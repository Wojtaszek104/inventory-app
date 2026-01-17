import { listItems } from "@/sync/items-service";
import { GetItemsResponse } from "@ionajda/inventory-api";
import { useInfiniteQuery } from "@tanstack/react-query";

export const useInfiniteItems = ({ search }: { search: string }) => {
  const infiniteItems = useInfiniteQuery<GetItemsResponse>({
    queryKey: ["items", "infinite", search],
    initialPageParam: 0,
    getNextPageParam: (lastPage) => {
      return lastPage.nextOffset;
    },
    queryFn: async ({ pageParam }) => {
      const typedPageParam = pageParam as number;
      return listItems({
        pagination: { pageIndex: typedPageParam / 10, pageSize: 10 },
        search,
      });
    },
  });
  return {
    infiniteItems,
  };
};
