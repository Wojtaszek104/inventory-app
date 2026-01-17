import { RequestHandler } from "express";
import { sql } from "slonik";
import { db } from "../app";
import { z } from "zod";
import { asyncHandler } from "../utils/asyncHandler";
import { getBorrowedItemsSchema } from "./borrowed-item-user.types";
import dayjs from "dayjs";

const getBorrowedItems: RequestHandler = asyncHandler(async (req, res) => {
  const borrowedItems = await db.any(sql.type(getBorrowedItemsSchema)`
      select ib.fine, ib.user_id, ib.id, i.id as book_id, i.name,   
      '' as book_status_message,  
      
      (select json_build_object('id', a.id, 'name', a.name) as author
      from authors a
      left join itemsAuthors ia on a.id = ia.author_id
      where ia.item_id = i.id 
      limit 1) as author, 
      
      ib.book_status, ib.return_date, ib.returned_at, ib.borrowed_at,
      ib.book_status
      from itemsArchive i
      join itemsBorrowed ib on i.id = ib.item_id
      where ib.user_id = ${res.locals.user?.id || ""}
    `);

  // TODO: Extract into fn.
  const borrowedItemsProcessed = borrowedItems.map((item) => {
    // If processing borrow, show message that book is being processed
    if (item.book_status === "processing_borrow") {
      item.book_status_message = "Odbierz książkę";
    } else if (item.book_status === "lost") {
      // wyswietl tez ile do zaplaty
      item.book_status_message = "Zagubiona, mandat: " + item.fine + " zł";
    } else if (item.book_status === "returned") {
      item.book_status_message = "Zwrócona";
    }
    // Jesli wypozyczona i spozniona + mandat
    else if (item.book_status === "borrowed") {
      if (!item.return_date) {
        res.status(500).json({ message: "Brak daty zwrotu" });
      }
      if (dayjs().isAfter(dayjs(item.return_date))) {
        item.book_status_message = "Po terminie, mandat: " + item.fine + " zł";
      } else {
        item.book_status_message = "Wypożyczona";
      }
    } else if (item.book_status === "processing_return") {
      if (!item.return_date) {
        res.status(500).json({ message: "Brak daty zwrotu" });
      }
      if (dayjs().isAfter(dayjs(item.return_date))) {
        item.book_status_message =
          "Zwróć książkę. Po terminie, mandat: " + item.fine + " zł";
      } else {
        item.book_status_message = "Zwróć książkę";
      }
    }
    return item;
  });

  res.json(borrowedItemsProcessed);
});

const borrowItem: RequestHandler = asyncHandler(async (req, res) => {
  const { id } = req.body;

  const item = await db.maybeOne(sql.unsafe`
      SELECT * FROM items WHERE id = ${id}
    `);

  if (!item) {
    res.status(404).json({ message: "Nie znaleziono książki" });
    return;
  }

  const isOverdueOnAnyItems = await db.oneFirst(sql.unsafe`
    SELECT EXISTS (
      SELECT 1 FROM itemsBorrowed WHERE user_id = ${
        res.locals.user?.id || ""
      } AND return_date < NOW() AND book_status = 'borrowed'
    )
  `);
  if (isOverdueOnAnyItems) {
    res.status(400).json({
      message: "Masz zaległe książki do zwrotu. Nie możesz wypożyczać nowych.",
    });
    return;
  }

  const isAlreadyBorrowed = await db.exists(sql.unsafe`
      SELECT 1 FROM itemsBorrowed WHERE item_id = ${id} AND user_id = ${
    res.locals.user?.id || ""
  }
    `);
  if (isAlreadyBorrowed) {
    res.status(400).json({
      message: "Nie możesz wypożyczyć więcej niż jednego egzemplarza książki.",
    });
    return;
  }

  if (item.quantity <= 0) {
    res
      .status(400)
      .json({ message: "Nie ma dostępnych egzemplarzy do wypożyczenia." });
    return;
  }

  // User has more borrowed items than specified in table options.max_items
  const userHasMaxBorrowedItems = await db.oneFirst(sql.unsafe`
    SELECT COUNT(*)::int >= (SELECT max_items FROM options)::int
    FROM itemsBorrowed
    WHERE user_id = ${res.locals.user?.id || ""}
    `);

  if (userHasMaxBorrowedItems) {
    res.status(400).json({
      message: "Przekroczono limit wypożyczonych książek.",
    });
    return;
  }

  await db.transaction(async (tx) => {
    await tx.query(sql.unsafe`
        UPDATE items SET quantity = quantity - 1 WHERE id = ${id}
      `);
    await tx.query(sql.unsafe`
        INSERT INTO itemsBorrowed (user_id, item_id)
        VALUES (${res.locals.user?.id || ""}, ${id})
      `);
  });

  res.status(200).json({
    message:
      "Wypożyczenie zostało dodane do realizacji. Odbierz książkę w bibliotece.",
  });
});

const updateBorrowedItem: RequestHandler = asyncHandler(async (req, res) => {
  const { id, action } = req.body;

  if (action === "return") {
    await db.query(sql.unsafe`
          UPDATE itemsBorrowed SET book_status = 'processing_return' WHERE id = ${id}
        `);
    res.json({
      message:
        "Zwrot książki został zarejestrowany. Oddaj książkę do biblioteki.",
    });
  } else if (action === "lose") {
    await db.query(sql.unsafe`
          UPDATE itemsBorrowed SET book_status = 'lost', fine = (
            select price from items where id = (select item_id from itemsBorrowed where id = ${id})
          ) WHERE id = ${id}
        `);
    res.json({ message: "Książka została zarejestrowana jako zgubiona." });
  } else if (action === "found") {
    const isLost = await db.oneFirst(sql.unsafe`
          SELECT book_status = 'lost' FROM itemsBorrowed WHERE id = ${id}
        `);
    if (!isLost) {
      res.status(400).json({ message: "Książka nie jest zgubiona." });
      return;
    }
    await db.query(sql.unsafe`
          UPDATE itemsBorrowed SET book_status = 'borrowed', fine = (SELECT price FROM items WHERE id = item_id) * (
            select overdue_per_day_fine * greatest(0, extract(epoch from 
        CURRENT_TIMESTAMP::timestamp - return_date::timestamp
    ) / 60)
           ) from options
         WHERE id = ${id}
        `);
    res.json({ message: "Książka została odnaleziona." });
  } else if (action === "prolong") {
    const canProlong = await db.one(sql.type(
      z.object({
        date_valid: z.boolean(),
        limit_valid: z.boolean(),
      })
    )`
        SELECT return_date > NOW() as date_valid, prolonged_times < (SELECT max_prolongations FROM options) as limit_valid FROM itemsBorrowed WHERE id = ${id}
      `);
    if (!canProlong.date_valid) {
      res.status(400).json({ message: "Przekroczono termin przedłużenia." });
      return;
    }
    if (!canProlong.limit_valid) {
      res
        .status(400)
        .json({ message: "Przekroczono limit przedłużeń dla tej książki." });
      return;
    }
    await db.query(sql.unsafe`
          UPDATE itemsBorrowed SET return_date = return_date + (SELECT return_interval FROM options), prolonged_times = prolonged_times + 1 WHERE id = ${id}
        `);
    res.json({ message: "Przedłużono termin zwrotu książki." });
  } else if (action === "cancel_borrow") {
    const canCancel = await db.one(sql.unsafe`
        SELECT book_status = 'processing_borrow' FROM itemsBorrowed WHERE id = ${id}
      `);
    if (!canCancel) {
      res.status(400).json({ message: "Nie można anulować wypożyczenia." });
      return;
    }

    await db.transaction(async (tx) => {
      await tx.query(sql.unsafe`
          UPDATE items SET quantity = quantity + 1 WHERE id = (SELECT item_id FROM itemsBorrowed WHERE id = ${id})
        `);
      await tx.query(sql.unsafe`
        DELETE FROM itemsBorrowed WHERE id = ${id}
      `);
    });
    res.json({ message: "Anulowano wypożyczenie." });
  } else if (action === "cancel_return") {
    const canCancel = await db.one(sql.unsafe`
        SELECT book_status = 'processing_return' FROM itemsBorrowed WHERE id = ${id}
      `);
    if (!canCancel) {
      res.status(400).json({ message: "Nie można anulować zwrotu." });
      return;
    }

    await db.query(sql.unsafe`
        UPDATE itemsBorrowed SET book_status = 'borrowed' WHERE id = ${id}
      `);
    res.json({ message: "Anulowano zwrot książki." });
  }
});

export const userBorrowedItemController = {
  getBorrowedItems,
  borrowItem,
  updateBorrowedItem,
};
