import { z } from "zod";
import { ITEM_SCHEMA } from "../models/models";
import { VALIDATION_ERROR_SCHEMA } from "../utils/zParse";

export const CATEGORY_SCHEMA_KEYS = {
  id: {
    key: "id",
    path: "id",
  },
  name: {
    key: "name",
    path: "name",
  },
} as const;

export type Category = z.infer<typeof CATEGORY_SCHEMA>;

export const CATEGORY_SCHEMA = z.object({
  [CATEGORY_SCHEMA_KEYS.id.key]: z.number(),
  [CATEGORY_SCHEMA_KEYS.name.key]: z
    .string({
      required_error: "Pole nazwa jest wymagane",
    })
    .min(3, { message: "Nazwa kategorii musi mieć co najmniej 3 znaki" })
    .max(50),
  items: z.array(z.number()).optional(),
});

export const DELETE_CATEGORY_CONFLICT_SCHEMA = VALIDATION_ERROR_SCHEMA.extend({
  items: z
    .array(
      z.object({
        name: z.string(),
        id: z.number(),
      })
    )
    .readonly(),
});

export type GetCategoryResponse = z.infer<typeof CATEGORY_SCHEMA> & {
  items: z.infer<typeof ITEM_SCHEMA>[];
};

export const CREATE_CATEGORY_SCHEMA = CATEGORY_SCHEMA.omit({ id: true });

export const UPDATE_CATEGORY_SCHEMA = CATEGORY_SCHEMA;
