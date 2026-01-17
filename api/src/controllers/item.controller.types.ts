import { z } from "zod";
import { ITEM_SCHEMA } from "../models/models";

export const CREATE_ITEM_SCHEMA = ITEM_SCHEMA.omit({
  id: true,
  is_borrowed: true,
  author: true,
}).and(
  z.object({
    authorId: z.number().optional(),
    authorName: z.string().optional(),
  })
);

export type GetItemResponse = z.infer<typeof ITEM_SCHEMA>;

export const UPDATE_ITEM_SCHEMA = ITEM_SCHEMA.omit({
  is_borrowed: true,
  author: true,
}).and(
  z.object({
    authorId: z.number().optional(),
    authorName: z.string().optional(),
  })
);

export type GetItemsResponse = {
  totalPages: number;
  totalItems: number;
  nextOffset: number | null;
  data: z.infer<typeof ITEM_SCHEMA>[];
};
