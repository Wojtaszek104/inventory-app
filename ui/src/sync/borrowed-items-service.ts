import { GetBorrowedItemsResponse } from "@ionajda/inventory-api";
import { request, postRequest, putRequest } from "./request";

export const getBorrowedItems = () => {
  return request<GetBorrowedItemsResponse>(`/api/borrowed-items`);
};

export const borrowItem = (id: number) => {
  return postRequest(`/api/borrowed-items`, { id });
};

export const cancelBorrow = async (id: number) => {
  return putRequest(`/api/borrowed-items`, { id, action: "cancel_borrow" });
};

export const returnBorrow = async (id: number) => {
  return putRequest(`/api/borrowed-items`, { id, action: "return" });
};

export const cancelReturn = async (id: number) => {
  return putRequest(`/api/borrowed-items`, { id, action: "cancel_return" });
};

export const prolongBorrow = async (id: number) => {
  return putRequest(`/api/borrowed-items`, { id, action: "prolong" });
};

export const loseBorrow = async (id: number) => {
  return putRequest(`/api/borrowed-items`, { id, action: "lose" });
};

export const foundBorrow = async (id: number) => {
  return putRequest(`/api/borrowed-items`, { id, action: "found" });
};
