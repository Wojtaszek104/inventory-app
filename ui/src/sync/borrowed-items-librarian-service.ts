import { GetBorrowedItemsLibrarianResponse } from "@ionajda/inventory-api";
import { putRequest, request } from "./request";

const getBorrowedItems = (uid?: string) => {
  return request<GetBorrowedItemsLibrarianResponse>(
    `/api/librarian/borrowed-items`,
    {
      params: { ...(uid && { uid }) },
    }
  );
};

const acceptBorrow = (id: number) => {
  return putRequest(`/api/librarian/borrowed-items`, {
    id,
    action: "accept",
  });
};

const acceptReturn = (id: number) => {
  return putRequest(`/api/librarian/borrowed-items`, {
    id,
    action: "acceptReturn",
  });
};

const forceProlong = (id: number) => {
  return putRequest(`/api/librarian/borrowed-items`, {
    id,
    action: "forceProlong",
  });
};

export const acceptOverdueReturn = (id: number) => {
  return putRequest(`/api/librarian/borrowed-items`, {
    id,
    action: "acceptOverdueReturn",
  });
};

export const acceptLostPayment = (id: number) => {
  return putRequest(`/api/librarian/borrowed-items`, {
    id,
    action: "acceptLostPayment",
  });
};

export type BorrowedItemsLibrarianActions = {
  acceptBorrow: (id: number) => void;
  acceptReturn: (id: number) => void;
  forceProlong: (id: number) => void;
  acceptOverdueReturn: (id: number) => void;
  acceptLostPayment: (id: number) => void;
};

export const borrowedItemsLibrarianService = {
  getBorrowedItems,
  acceptBorrow,
  acceptReturn,
  forceProlong,
  acceptOverdueReturn,
  acceptLostPayment,
};
