import { z } from "zod";
import { BORROWED_ITEM_SCHEMA, ITEM_SCHEMA } from "../models/models";

export const getBorrowedItemsSchema = BORROWED_ITEM_SCHEMA.merge(
  ITEM_SCHEMA.pick({
    name: true,
    author: true,
  })
).merge(
  z.object({
    book_id: z.number(),
  })
);

export type GetBorrowedItemsResponse = z.infer<typeof getBorrowedItemsSchema>[];
