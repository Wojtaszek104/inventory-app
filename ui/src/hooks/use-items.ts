import { listItems } from "@/sync/items-service";
import { ReactQueryKeys } from "@/utils/react-query";
import { GetItemsResponse } from "@ionajda/inventory-api";
import { useQuery } from "@tanstack/react-query";
import { SortingState } from "@tanstack/react-table";

export type Pagination = {
  pageIndex: number;
  pageSize: number;
};

type UseItemsProps = {
  pagination: Pagination;
  sorting: SortingState;
  search?: string;
  category?: string;
  author?: string;
};

export const useItems = ({
  pagination,
  sorting,
  search,
  category,
  author,
}: UseItemsProps) => {
  const items = useQuery<GetItemsResponse>({
    queryKey: ReactQueryKeys.ITEMS(
      pagination,
      sorting,
      search,
      category,
      author
    ),
    queryFn: async () => {
      return listItems({ pagination, sorting, search, category, author });
    },
  });

  return {
    query: items,
    data: items.data,
    refetch: items.refetch,
  };
};
