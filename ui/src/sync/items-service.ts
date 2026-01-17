import {
  CREATE_ITEM_SCHEMA,
  GetItemResponse,
  GetItemsResponse,
  UPDATE_ITEM_SCHEMA,
} from "@ionajda/inventory-api";
import { deleteRequest, postRequest, putRequest, request } from "./request";
import { Pagination } from "@/hooks/use-items";
import { SortingState } from "@tanstack/react-table";
import { z } from "zod";

export const listItems = async ({
  pagination,
  sorting,
  search = "",
  category = "",
  author = "",
}: {
  pagination: Pagination;
  sorting?: SortingState;
  search?: string;
  category?: string;
  author?: string;
}) => {
  const params = {
    limit: pagination.pageSize,
    offset: pagination.pageIndex * pagination.pageSize,
    sort: sorting?.[0]?.id || "",
    order: sorting?.[0]?.desc ? "desc" : "asc",
    search,
    category,
    author,
  };

  return request<GetItemsResponse>(`/api/items`, { params });
};

export const getItems = () => {
  return request<GetItemsResponse>(`/api/items`);
};

export const getItem = (id: number) => {
  return request<GetItemResponse>(`/api/items/${id}`);
};

export const deleteItem = (id: number) => {
  return deleteRequest(`/api/items/${id}`);
};

export const createItem = (data: z.infer<typeof CREATE_ITEM_SCHEMA>) => {
  return postRequest("/api/items", data);
};

export const updateItem = async (data: z.infer<typeof UPDATE_ITEM_SCHEMA>) => {
  return putRequest(`/api/items/${data.id}`, data);
};
