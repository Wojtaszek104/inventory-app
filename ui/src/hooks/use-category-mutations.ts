import { useMutation, useQueryClient } from "@tanstack/react-query";
import { ReactQueryKeys } from "../utils/react-query";
import {
  createCategory,
  deleteCategory,
  updateCategory,
} from "@/sync/categories-service";
import { z } from "zod";
import {
  CREATE_CATEGORY_SCHEMA,
  UPDATE_CATEGORY_SCHEMA,
} from "@ionajda/inventory-api";

export const useCategoryMutations = () => {
  const queryClient = useQueryClient();

  const createCategoryMutation = useMutation({
    mutationFn: (data: z.infer<typeof CREATE_CATEGORY_SCHEMA>) => {
      return createCategory(data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ReactQueryKeys.CATEGORIES(),
      });
      queryClient.invalidateQueries({
        queryKey: ReactQueryKeys.ALL_ITEMS(),
      });
    },
  });

  const deleteCategoryMutation = useMutation({
    mutationFn: (id: number) => {
      return deleteCategory(id);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ReactQueryKeys.CATEGORIES(),
      });
      queryClient.invalidateQueries({
        queryKey: ReactQueryKeys.ALL_ITEMS(),
      });
    },
  });

  const updateCategoryMutation = useMutation({
    mutationFn: ({
      data,
    }: {
      data: z.infer<typeof UPDATE_CATEGORY_SCHEMA>;
    }) => {
      return updateCategory(data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ReactQueryKeys.CATEGORIES(),
      });
      queryClient.invalidateQueries({
        queryKey: ReactQueryKeys.ALL_ITEMS(),
      });
    },
  });

  return {
    createCategoryMutation,
    deleteCategoryMutation,
    updateCategoryMutation,
  };
};
