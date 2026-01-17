import { listCategories } from "@/sync/categories-service";
import { useQuery } from "@tanstack/react-query";

export const useCategories = () => {
  const query = useQuery({
    queryKey: ["categories"],
    queryFn: () => listCategories(),
  });

  return {
    categories: query.data,
    query,
  };
};
