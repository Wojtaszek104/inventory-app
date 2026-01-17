import { RequestHandler } from "express";
import { sql } from "slonik";
import { db } from "../app";
import { asyncHandler } from "../utils/asyncHandler";
import { getBorrowedItemsLibrarianSchema } from "./borrowed-item-librarian.types";
import dayjs from "dayjs";

const getBorrowedItems: RequestHandler = asyncHandler(async (req, res) => {
  const { uid } = req.query;

  const borrowedItems = await db.any(sql.type(getBorrowedItemsLibrarianSchema)`
      select      
      
      (select email from auth.users where id = ib.user_id) as user_email, 
      ib.user_id, ib.id, i.id as book_id, i.name, ib.fine, '' as book_status_message,     
      
      (select json_build_object('id', a.id, 'name', a.name) as author
      from authors a
      left join itemsAuthors ia on a.id = ia.author_id
      where ia.item_id = i.id 
      limit 1) as author, 
      
      ib.book_status, ib.return_date, ib.returned_at, ib.borrowed_at,
      ib.book_status
      from itemsArchive i
      join itemsBorrowed ib on i.id = ib.item_id
      ${
        uid
          ? sql.fragment`where ib.user_id = ${uid.toString()}`
          : sql.fragment``
      }
    `);

  // TODO: Extract into FN.
  const borrowedItemsProcessed = borrowedItems.map((item) => {
    // If processing borrow, show message that book is being processed
    if (item.book_status === "processing_borrow") {
      item.book_status_message = "Wydaj książkę";
    } else if (item.book_status === "lost") {
      // wyswietl tez ile do zaplaty
      if (item.fine) {
        item.book_status_message = "Zagubiona, mandat: " + item.fine + " zł";
      } else {
        item.book_status_message = "Zagubiona.";
      }
    } else if (item.book_status === "returned") {
      item.book_status_message = "Zwrócona";
    } else if (item.book_status === "borrowed") {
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
          "Przyjmij zwrot. Po terminie, mandat: " + item.fine + " zł";
      } else {
        item.book_status_message = "Przyjmij zwrot";
      }
    }
    return item;
  });

  res.json(borrowedItemsProcessed);
});

const updateBorrowedItem: RequestHandler = asyncHandler(async (req, res) => {
  const { id, action } = req.body;

  console.log(id, action);

  let message = "";
  if (action === "accept") {
    await db.query(sql.unsafe`
        UPDATE itemsBorrowed SET book_status = 'borrowed',
        borrowed_at = NOW(),
        return_date = NOW() + (SELECT return_interval FROM options)
        WHERE id = ${id}
    `);
    message = "Wydano książkę";
  } else if (action === "acceptReturn" || action === "acceptOverdueReturn") {
    await db.transaction(async (tx) => {
      await tx.query(sql.unsafe`
          UPDATE items SET quantity = quantity + 1 WHERE id = ${id}
        `);
      await tx.query(sql.unsafe`
          UPDATE itemsBorrowed SET book_status = 'returned',
          returned_at = NOW(),
          fine = 0
          WHERE id = ${id}
        `);
    });
    message = "Zaakceptowano zwrot książki";
  } else if (action === "acceptLostPayment") {
    await db.query(sql.unsafe`
        UPDATE itemsBorrowed SET book_status = 'lost',
        fine = 0 
        WHERE id = ${id}
    `);
    message = "Zaakceptowano zgubienie książki";
  } else if (action === "forceProlong") {
    // overrides max limit of prolongs for user
    await db.query(sql.unsafe`
        UPDATE itemsBorrowed SET return_date = NOW() + (SELECT return_interval FROM options),
        book_status = 'borrowed',
        fine = 0
        WHERE id = ${id}
    `);
    message = "Przedłużono termin zwrotu";
  }

  res.json({ message });
});

export const librarianBorrowedItemController = {
  getBorrowedItems,
  updateBorrowedItem,
};
