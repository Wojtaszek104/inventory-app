import { getItem } from "@/sync/items-service";
import { ReactQueryKeys } from "@/utils/react-query";
import { useQuery } from "@tanstack/react-query";

export const useItem = (id: number | null) => {
  const item = useQuery({
    queryKey: ReactQueryKeys.ITEM(id!),
    queryFn: async () => {
      return getItem(id!);
    },
    enabled: !!id,
  });

  return {
    query: item,
    data: item.data,
  };
};
