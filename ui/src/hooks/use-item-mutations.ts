import { useMutation, useQueryClient } from "@tanstack/react-query";
import { ReactQueryKeys } from "@/utils/react-query";
import { createItem, deleteItem, updateItem } from "@/sync/items-service";
import { CREATE_ITEM_SCHEMA, UPDATE_ITEM_SCHEMA } from "@ionajda/inventory-api";
import { z } from "zod";
import { useToast } from "@/components/ui/use-toast";

export const useItemMutations = () => {
  const queryClient = useQueryClient();
  const toast = useToast();

  const createItemMutation = useMutation({
    mutationFn: async (data: z.infer<typeof CREATE_ITEM_SCHEMA>) => {
      return createItem(data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ReactQueryKeys.ALL_ITEMS(),
      });
      toast.toast({
        description: "Książka została dodana",
      });
    },
  });

  const deleteItemMutation = useMutation({
    mutationFn: async (id: number) => {
      return deleteItem(id);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ReactQueryKeys.ALL_ITEMS(),
      });
      queryClient.invalidateQueries({
        queryKey: ReactQueryKeys.CATEGORIES(),
      });
      console.log("here");
      toast.toast({
        description: "Książka została usunięta",
      });
    },
  });

  const updateItemMutation = useMutation({
    mutationFn: async ({
      data,
    }: {
      data: z.infer<typeof UPDATE_ITEM_SCHEMA>;
    }) => {
      return updateItem(data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ReactQueryKeys.ALL_ITEMS(),
      });
      queryClient.invalidateQueries({
        queryKey: ReactQueryKeys.CATEGORIES(),
      });
      toast.toast({
        description: "Książka została zaktualizowana",
      });
    },
  });

  return {
    createItemMutation,
    deleteItemMutation,
    updateItemMutation,
  };
};
