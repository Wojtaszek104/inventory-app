import { Response, Request } from "express";
import { RequestHandler } from "express-serve-static-core";
import { db } from "../app";
import { sql } from "slonik";
import z from "zod";
import { zParse } from "../utils/zParse";
import {
  ID_PARAM_SCHEMA,
  ITEM_SCHEMA,
  PAGINATE_SCHEMA,
  SORT_SCHEMA,
} from "../models/models";
import { asyncHandler } from "../utils/asyncHandler";
import { CREATE_ITEM_SCHEMA } from "./item.controller.types";

const createItem: RequestHandler = asyncHandler(async (req, res) => {
  const { body } = await zParse(
    z.object({
      body: CREATE_ITEM_SCHEMA,
    }),
    req
  );

  const id = await db.transaction(async (tx) => {
    const newItem = await tx.one(sql.unsafe`
      insert into items (name, description, quantity, tagline)
      values (${body.name}, ${body.description || ""}, ${body.quantity}, ${
      body.tagline || null
    })
      returning *
    `);

    if (body.categories) {
      const categoryInserts = body.categories.map((category) =>
        tx.query(sql.unsafe`
          insert into itemsCategories (item_id, category_id)
          values (${newItem.id}, ${category.id})
        `)
      );
      await Promise.all(categoryInserts);
    } else {
      await tx.query(sql.unsafe`
        insert into itemsCategories (item_id, category_id)
        values (${newItem.id}, 11)
      `);
    }

    let authorId = body.authorId;
    if (body.authorName) {
      authorId = await tx.oneFirst(sql.unsafe`
    insert into authors (name)
    values (${body.authorName})
    returning id
  `);
    }
    if (!authorId) {
      // TODO: dont hard-code this.
      authorId = 14; // default author
    }

    await tx.query(sql.unsafe`
      insert into itemsAuthors (item_id, author_id)
      values (${newItem.id}, ${authorId!})
    `);

    return newItem.id;
  });

  res.status(201).json({ id });
});

const getItem: RequestHandler = asyncHandler(async (req, res, next) => {
  const { params } = await zParse(ID_PARAM_SCHEMA, req);

  const result = await db.maybeOne(
    sql.type(ITEM_SCHEMA)`
    select i.*,

    (select json_agg(obj) as categories 
    from (
    select json_build_object('id', c.id, 'name', c.name) as obj 
    from itemsCategories ic
    join categories c on ic.category_id = c.id
    where ic.item_id = i.id
    ) tmp ),

    (select json_build_object('id', a.id, 'name', a.name) as author
    from authors a
    left join itemsAuthors ia on a.id = ia.author_id
    where ia.item_id = i.id 
    limit 1) as author,

    (select exists (select 1 from itemsBorrowed bi where bi.item_id = i.id and bi.user_id = ${
      res.locals.user?.id || null
    } and bi.book_status NOT IN ('returned', 'lost') )) as is_borrowed

    from items i

    where i.id = ${params.id}
  `
  );

  if (!result) {
    return next({ message: "Nie znaleziono książki", status: 404 });
  }

  res.json(result);
});

const updateItem: RequestHandler = asyncHandler(
  async (req: Request, res: Response): Promise<void> => {
    const { id } = req.params;

    const { body } = await zParse(
      z.object({
        body: CREATE_ITEM_SCHEMA,
      }),
      req
    );

    await db.oneFirst(sql.unsafe`
      update items
      set name = ${body.name},
          description = ${body.description || ""},
          quantity = ${body.quantity},
          tagline = ${body.tagline || null}
      where id = ${id}
      returning id
    `);

    await db.transaction(async (tx) => {
      await tx.query(sql.unsafe`
        delete from itemsCategories where item_id = ${id}
        `);
      if (body.categories) {
        const categoryInserts = body.categories.map((category) =>
          tx.query(sql.unsafe`
              insert into itemsCategories (item_id, category_id)
              values (${id}, ${category.id})
            `)
        );
        await Promise.all(categoryInserts);
      } else {
        await tx.query(sql.unsafe`
            insert into itemsCategories (item_id, category_id)
            values (${id}, 11)
          `);
      }

      let authorId = body.authorId;
      if (body.authorName) {
        authorId = await tx.oneFirst(sql.unsafe`
          insert into authors (name)
          values (${body.authorName})
          returning id
        `);
      }
      if (!authorId) {
        // TODO: dont hard-code this.
        authorId = 14; // default author
      }

      // delete all authors for this item
      await tx.query(sql.unsafe`
          delete from itemsAuthors where item_id = ${id}
        `);

      await tx.query(sql.unsafe`
          insert into itemsAuthors (item_id, author_id)
          values (${id}, ${authorId!})
        `);
    });

    res.status(200).json({ id });
  }
);

const getItems: RequestHandler = async (req, res) => {
  const { query } = await zParse(
    z.object({
      query: PAGINATE_SCHEMA.merge(SORT_SCHEMA).merge(
        z.object({
          search: z.string().optional(),
          category: z.string().optional(),
          author: z.string().optional(),
        })
      ),
    }),
    req
  );

  const orderBy = query.sort || "name";
  const order = query.order || "asc";
  const search = query.search ? `%${query.search}%` : "%";
  const category = query.category ? `%${query.category}%` : "%";
  const authorId = query.author ? parseInt(query.author, 10) : null;

  const result = await db.any(sql.type(ITEM_SCHEMA)`
    select i.*,

    (select json_agg(obj) as categories 
    from (
    select json_build_object('id', c.id, 'name', c.name) as obj 
    from itemsCategories ic
    join categories c on ic.category_id = c.id
    where ic.item_id = i.id
    ) tmp ),

    (select json_build_object('id', a.id, 'name', a.name) as author
    from authors a
    left join itemsAuthors ia on a.id = ia.author_id
    where ia.item_id = i.id 
    limit 1) as author,

    ${
      res.locals.user
        ? sql.fragment`
      (select exists (select 1 from itemsBorrowed bi where bi.item_id = i.id and bi.user_id = ${
        res.locals.user.id || null
      } and bi.book_status NOT IN ('returned', 'lost') )) as is_borrowed
    `
        : ""
    }
  
    from items i

    -- will have to optimize this later since its used in select and here, maybe it should b in the where clause?
    left join itemsCategories ic on i.id = ic.item_id
    left join categories c on ic.category_id = c.id
    left join itemsAuthors ia on i.id = ia.item_id

    where i.name ILIKE ${search} and c.name ILIKE ${category} ${
    authorId ? sql.fragment`and ia.author_id = ${authorId}` : sql.fragment``
  }

    group by i.id
    
    order by (case when 'asc' = ${sql.literalValue(
      order
    )} then i.${sql.identifier([orderBy])} end) asc,
    (case when 'desc' = ${sql.literalValue(order)} then i.${sql.identifier([
    orderBy,
  ])} end) desc

    limit ${query.limit || 10} offset ${query.offset || 0}
  `);

  const cursor = await db.one(sql.type(
    z.object({
      total_items: z.number(),
      total_pages: z.number(),
    })
  )`
      select count(*)::integer as total_items,

      ceil(count(*) / ${query.limit || 10}::float)::integer as total_pages
      
      from (
        select i.id
        from items i
        left join itemsCategories ic on i.id = ic.item_id
        left join categories c on ic.category_id = c.id
        left join itemsAuthors ia on i.id = ia.item_id
          where i.name ILIKE ${search} and c.name ILIKE ${category} ${
    authorId ? sql.fragment`and ia.author_id = ${authorId}` : sql.fragment``
  }
        group by i.id
      ) as subquery
    `);

  const nextOffset =
    cursor.total_items > query.offset + query.limit
      ? query.offset + query.limit
      : null;

  res.json({
    data: result,
    totalItems: cursor.total_items,
    totalPages: cursor.total_pages,
    nextOffset,
  });
};

const deleteItem = asyncHandler(async (req, res, next) => {
  const { params } = await zParse(ID_PARAM_SCHEMA, req);

  // Check book exists
  const item = await db.maybeOne(sql.unsafe`
      select *
      from items
      where id = ${params.id}
  `);

  if (!item) {
    return {
      status: 404,
      message: "Nie znaleziono książki",
    };
  }

  const result = await db.transaction(async (tx) => {
    // Get borrowed items for this item
    const borrowedItems = await tx.any(sql.unsafe`
      select *
      from itemsBorrowed
      where item_id = ${params.id}
    `);

    // Nobody borrowed it, ever. So remove it from the archive.
    if (!borrowedItems.length) {
      await tx.query(sql.unsafe`
          delete from itemsArchive
          where id = ${params.id}
        `);
    } else {
      // Check if any of the borrowed items are not returned
      const notReturned = borrowedItems.find(
        (item) => item.book_status !== "returned"
      );

      if (notReturned) {
        return {
          status: 400,
          message: "Nie można usunąć książki, ponieważ jest ona wypożyczona.",
        };
      }
    }

    await tx.maybeOne(sql.unsafe`
      delete from items
      where id = ${params.id}
      returning *
      `);
  });

  if (result) {
    return next(result);
  }

  res.status(204).send();
});

export const itemController = {
  getItems,
  getItem,
  createItem,
  deleteItem,
  updateItem,
};
