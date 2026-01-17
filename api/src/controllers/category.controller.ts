import { RequestHandler } from "express";
import { createValidationErrors, zParse } from "../utils/zParse";
import { z } from "zod";
import { db } from "../app";
import { ITEM_SCHEMA } from "../models/models";
import { sql } from "slonik";
import { asyncHandler } from "../utils/asyncHandler";
import {
  CATEGORY_SCHEMA,
  CATEGORY_SCHEMA_KEYS,
  DELETE_CATEGORY_CONFLICT_SCHEMA,
} from "./category.controller.types";

const getCategories: RequestHandler = asyncHandler(async (req, res) => {
  const result = await db.any(sql.type(CATEGORY_SCHEMA)`
    select c.*
    from categories c
    order by c.id
  `);
  res.json(result);
});

const getCategory: RequestHandler = asyncHandler(async (req, res, next) => {
  const { id } = req.params;

  const result = await db.maybeOne(sql.type(CATEGORY_SCHEMA)`
      select c.*
      from categories c
      where c.id = ${id}
    `);

  if (!result) {
    return next({ message: "Category not found", status: 404 });
  }

  const itemsInCategory = await db.any(sql.unsafe`
      select i.*
      from items i
      join itemsCategories ic on i.id = ic.item_id
      where ic.category_id = ${id}
    `);

  res.json({ ...result, items: itemsInCategory });
});

const createCategory = asyncHandler(async (req, res, next) => {
  const { body } = await zParse(
    z.object({
      body: CATEGORY_SCHEMA.omit({
        id: true,
      }).extend({
        items: z.array(z.number()).optional(),
      }),
    }),
    req
  );

  const categoryExists = await db.exists(
    sql.unsafe`
    select
    from categories c
    where c.name = ${body.name}
  `
  );

  if (categoryExists) {
    const error = createValidationErrors([
      {
        message: "Kategoria o podanej nazwie już istnieje.",
        path: CATEGORY_SCHEMA_KEYS.name.path,
      },
    ]);
    res.status(409).json(error);
  } else {
    const newCat = await db.one(sql.type(CATEGORY_SCHEMA)`
        insert into categories (name)
        values (${body.name})
        returning *
      `);

    if (body.items && body.items.length > 0) {
      const itemCategoryInserts = body.items.map((itemId) =>
        db.query(sql.unsafe`
            insert into itemsCategories (item_id, category_id)
            values (${itemId}, ${newCat.id})
          `)
      );
      await Promise.all(itemCategoryInserts);
    }

    res.status(201).json(newCat);
  }
});

const deleteCategory: RequestHandler = asyncHandler(async (req, res, next) => {
  const { id } = req.params;

  if (id === "11") {
    return next({
      message: "Nie możesz usunąć domyślnej kategorii",
      status: 409,
    });
  }

  const itemsInCategory = await db.any(
    sql.type(ITEM_SCHEMA.pick({ id: true, name: true }))`
      select i.id, i.name
      from items i
      join itemsCategories ic on i.id = ic.item_id
      where ic.category_id = ${id}
      and not exists (
        select 1
        from itemsCategories ic2
        where ic2.item_id = i.id
        and ic2.category_id != ${id}
      )
      `
  );

  if (itemsInCategory.length) {
    const orphanedMessage = `The following items would become orphaned if this category is deleted: ${itemsInCategory.map(
      (i) => i.name
    )}. Please move them to another category first.`;
    res.status(409).json(
      createValidationErrors<z.infer<typeof DELETE_CATEGORY_CONFLICT_SCHEMA>>({
        path: "root",
        message: orphanedMessage,
        items: itemsInCategory,
      })
    );
    return;
  }

  const deleted = await db.any(
    sql.unsafe`
      delete from categories c
      where c.id = ${id}
    `
  );

  if (!deleted) {
    return next({ message: "Category not found", status: 404 });
  }

  res.status(204).send();
});

const updateCategory: RequestHandler = asyncHandler(async (req, res, next) => {
  const validationSchema = z.object({
    body: CATEGORY_SCHEMA.omit({ id: true }).extend({
      items: z.array(z.number()).optional(),
    }),
  });

  try {
    const parsedBody = await zParse(validationSchema.pick({ body: true }), req);

    const { body } = parsedBody;
    const { id } = req.params;

    if (!id) {
      throw new Error("ID is required");
    }

    if (id === "11" && body.name !== "Nieznana") {
      res.status(400).json({
        message: "Nie można zmienić nazwy kategorii 'Nieznana'.",
      });
      return;
    }

    const updatedCategory = await db.one(sql.type(
      CATEGORY_SCHEMA.omit({ items: true })
    )`
      update categories
      set name = ${body.name}
      where id = ${id}
      returning id, name
    `);

    const itemsToRemoveCategory = await db.any(sql.type(
      z.object({ id: z.number() })
    )`
      select item_id as id
      from itemsCategories
      where category_id = ${id}
    `);

    if (
      id === "11" &&
      itemsToRemoveCategory.length > 0 &&
      (!body.items || body.items.length === 0)
    ) {
      res.status(400).json({
        message:
          "Nie można usunąć kategorii 'Nieznana', gdy jest to jedyna kategoria przypisana do przedmiotu.",
      });
      return;
    }

    await db.query(sql.unsafe`
      delete from itemsCategories where category_id = ${id}
    `);

    if (body.items && body.items.length > 0) {
      const itemCategoryInserts = body.items.map((itemId) =>
        db.query(sql.unsafe`
          insert into itemsCategories (item_id, category_id)
          values (${itemId}, ${id})
        `)
      );
      await Promise.all(itemCategoryInserts);
    }

    const unknownCategory = await db.one(sql.type(CATEGORY_SCHEMA)`
      select *
      from categories
      where name = 'Nieznana'
    `);

    if (body.items && body.items.length > 0) {
      const removeUnknownCategory = body.items.map((itemId) =>
        db.query(sql.unsafe`
          delete from itemsCategories
          where item_id = ${itemId} and category_id = ${unknownCategory.id}
        `)
      );
      await Promise.all(removeUnknownCategory);
    }

    const itemsWithNoCategory = itemsToRemoveCategory.filter(
      (item) => !body.items || !body.items.includes(item.id)
    );

    if (itemsWithNoCategory.length > 0) {
      const updateItems = itemsWithNoCategory.map((item) =>
        db.query(sql.unsafe`
          insert into itemsCategories (item_id, category_id)
          values (${item.id}, ${unknownCategory.id})
        `)
      );
      await Promise.all(updateItems);
    }

    const finalCategory = await db.one(sql.type(
      CATEGORY_SCHEMA.extend({ items: z.array(z.number()).optional() })
    )`
      select c.id, c.name, coalesce(array_agg(ic.item_id) filter (where ic.item_id is not null), '{}') as items
      from categories c
      left join itemsCategories ic on c.id = ic.category_id
      where c.id = ${id}
      group by c.id
    `);

    res.status(200).json(finalCategory);
  } catch (error) {
    next(error);
  }
});

export const categoryController = {
  getCategories,
  getCategory,
  createCategory,
  deleteCategory,
  updateCategory,
};
