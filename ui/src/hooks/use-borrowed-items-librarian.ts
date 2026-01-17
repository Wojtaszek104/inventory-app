import { ReactQueryKeys } from "@/utils/react-query";
import { useMutation, useQuery } from "@tanstack/react-query";
import { useSession } from "./use-session";
import { borrowedItemsLibrarianService } from "@/sync/borrowed-items-librarian-service";
import { queryClient } from "@/main";

export const useBorrowedItemsLibrarian = (uid?: string) => {
  const { session } = useSession();

  const borrowedItems = useQuery({
    queryKey: ReactQueryKeys.BORROWED_ITEMS_LIBRARIAN(uid),
    queryFn: () => borrowedItemsLibrarianService.getBorrowedItems(uid),
    enabled:
      !!session?.user?.id && session?.user?.user_metadata.role === "librarian",
  });

  const acceptBorrow = useMutation({
    mutationFn: async (id: number) => {
      return borrowedItemsLibrarianService.acceptBorrow(id);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ReactQueryKeys.ALL_ITEMS(),
      });
    },
  });

  const acceptReturn = useMutation({
    mutationFn: async (id: number) => {
      return borrowedItemsLibrarianService.acceptReturn(id);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ReactQueryKeys.ALL_ITEMS(),
      });
    },
  });

  const forceProlong = useMutation({
    mutationFn: async (id: number) => {
      return borrowedItemsLibrarianService.forceProlong(id);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ReactQueryKeys.ALL_ITEMS(),
      });
    },
  });

  const acceptOverdueReturn = useMutation({
    mutationFn: async (id: number) => {
      return borrowedItemsLibrarianService.acceptOverdueReturn(id);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ReactQueryKeys.ALL_ITEMS(),
      });
    },
  });

  const acceptLostPayment = useMutation({
    mutationFn: async (id: number) => {
      return borrowedItemsLibrarianService.acceptLostPayment(id);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ReactQueryKeys.ALL_ITEMS(),
      });
    },
  });

  return {
    forceProlong,
    borrowedItems,
    acceptBorrow,
    acceptReturn,
    acceptOverdueReturn,
    acceptLostPayment,
  };
};
