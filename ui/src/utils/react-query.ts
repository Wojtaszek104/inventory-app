import { Pagination } from "@/hooks/use-items";
import { SortingState } from "@tanstack/react-table";

export const ReactQueryKeys = {
  CATEGORIES: () => ["categories"],
  CATEGORY: (id: number) => ["category", id],
  ALL_ITEMS: () => ["items"],
  ITEMS: (
    pagination?: Pagination,
    sorting?: SortingState,
    search?: string,
    category?: string,
    author?: string
  ) => {
    return ["items", "list", pagination, sorting, search, category, author];
  },
  ITEM: (id?: number) => ["items", "item", id],
  BORROWED_ITEMS: (uid?: string) => ["items", "borrowed", uid],
  BORROWED_ITEMS_LIBRARIAN: (uid?: string) => [
    "items",
    "borrowed-librarian",
    uid,
  ],
};
