import {
  CREATE_CATEGORY_SCHEMA,
  UPDATE_CATEGORY_SCHEMA,
} from "@ionajda/inventory-api";
import { request, postRequest, deleteRequest, putRequest } from "./request";
import { z } from "zod";

export const getCategory = (id: number) => {
  return request(`/api/categories/${id}`);
};

export const createCategory = (
  data: z.infer<typeof CREATE_CATEGORY_SCHEMA>
) => {
  return postRequest<{
    id: number;
  }>("/api/categories", data);
};

export const deleteCategory = (id: number) => {
  return deleteRequest(`/api/categories/${id}`);
};

export const updateCategory = (
  data: z.infer<typeof UPDATE_CATEGORY_SCHEMA>
) => {
  return putRequest(`/api/categories/${data.id}`, data);
};

export const getUnknownCategory = async (): Promise<Category> => {
  const categories = await listCategories();
  const unknownCategory = categories.find((cat) => cat.name === "Nieznana");
  if (!unknownCategory) {
    throw new Error("Unknown category not found");
  }
  return unknownCategory;
};

type Category = {
  id: number;
  name: string;
};

export const listCategories = () => {
  return request<Category[]>(`/api/categories`);
};
