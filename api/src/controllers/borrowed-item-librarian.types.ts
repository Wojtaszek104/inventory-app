import { z } from "zod";
import { BORROWED_ITEM_SCHEMA, ITEM_SCHEMA } from "../models/models";

export const getBorrowedItemsLibrarianSchema = BORROWED_ITEM_SCHEMA.merge(
  ITEM_SCHEMA.pick({
    name: true,
    author: true,
  })
).merge(
  z.object({
    book_id: z.number(),
    user_id: z.string(),
    user_email: z.string(),
  })
);

export type GetBorrowedItemsLibrarianResponse = z.infer<
  typeof getBorrowedItemsLibrarianSchema
>[];
