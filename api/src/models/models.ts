import { z } from "zod";
import { CATEGORY_SCHEMA } from "../controllers/category.controller.types";

const transformTimestampToDate = (value: number) => {
  if (value) {
    return new Date(value);
  }
  return null;
};

export const ID_PARAM_SCHEMA = z.object({
  params: z.object({
    id: z.string(),
  }),
});

export const PAGINATE_SCHEMA = z.object({
  limit: z.number({ coerce: true }).gte(1).max(100).default(10),
  offset: z.number({ coerce: true }).gte(0).default(0),
});

export const SORT_SCHEMA = z.object({
  sort: z.string().optional(),
  order: z.string().optional(),
});

const bookStatuses = [
  "processing_borrow",
  "borrowed",
  "processing_return",
  "returned",
  "lost",
] as const;

export const BORROWED_ITEM_SCHEMA = z.object({
  id: z.number(),
  book_status: z.enum(bookStatuses),
  return_date: z
    .number()
    .transform(transformTimestampToDate)
    .nullable()
    .optional(),
  returned_at: z
    .number()
    .transform(transformTimestampToDate)
    .nullable()
    .optional(),
  borrowed_at: z
    .number()
    .transform(transformTimestampToDate)
    .nullable()
    .optional(),
  book_status_message: z.string(),
  fine: z.number(),
});

export const AUTHOR_SCHEMA = z.object({
  id: z.number(),
  name: z
    .string({
      required_error: "Imię autora jest wymagane",
    })
    .max(255),
});

export const ITEM_SCHEMA = z.object({
  id: z.number(),
  name: z
    .string({
      required_error: "Tytuł książki jest wymagany",
    })
    .max(255),
  description: z.string().max(1500).optional(),
  quantity: z
    .number({
      required_error: "Proszę podać ilość dostępnych egzemplarzy",
    })
    .int({ message: "Ilość sztuk musi być liczbą całkowitą" }),
  categories: z.array(CATEGORY_SCHEMA),
  author: AUTHOR_SCHEMA,
  tagline: z.string().max(150).nullable().optional(),
  is_borrowed: z.boolean().optional(),
  price: z.number().optional(),
});
