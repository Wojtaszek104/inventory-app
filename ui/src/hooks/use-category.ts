import { getCategory } from "@/sync/categories-service";
import { ReactQueryKeys } from "@/utils/react-query";
import { GetCategoryResponse } from "@ionajda/inventory-api";
import { useQuery } from "@tanstack/react-query";

export const useCategory = (id: number | null) => {
  const category = useQuery<GetCategoryResponse>({
    queryKey: ReactQueryKeys.CATEGORY(id!),
    queryFn: () => {
      return getCategory(id!);
    },
    enabled: !!id,
  });
  return {
    query: category,
    data: category.data,
  };
};
