import { queryClient } from "@/main";
import * as service from "@/sync/borrowed-items-service";
import { ReactQueryKeys } from "@/utils/react-query";
import { useMutation } from "@tanstack/react-query";

export type BorrowItemMutations = {
  borrow: ({ itemId }: { itemId: number }) => void;
  cancelBorrow: (id: number) => void;
  returnBorrow: (id: number) => void;
  cancelReturn: (id: number) => void;
  prolongBorrow: (id: number) => void;
  loseBorrow: (id: number) => void;
  foundBorrow: (id: number) => void;
};

export const useBorrowItem = () => {
  const borrow = useMutation({
    mutationFn: async ({ itemId }: { itemId: number }) => {
      return service.borrowItem(itemId);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ReactQueryKeys.ALL_ITEMS(),
      });
    },
  });

  const cancelBorrow = useMutation({
    mutationFn: async (id: number) => {
      return service.cancelBorrow(id);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ReactQueryKeys.ALL_ITEMS(),
      });
    },
  });

  const returnBorrow = useMutation({
    mutationFn: async (id: number) => {
      return service.returnBorrow(id);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ReactQueryKeys.ALL_ITEMS(),
      });
    },
  });

  const cancelReturn = useMutation({
    mutationFn: async (id: number) => {
      return service.cancelReturn(id);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ReactQueryKeys.ALL_ITEMS(),
      });
    },
  });

  const prolongBorrow = useMutation({
    mutationFn: async (id: number) => {
      return service.prolongBorrow(id);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ReactQueryKeys.ALL_ITEMS(),
      });
    },
  });

  const loseBorrow = useMutation({
    mutationFn: async (id: number) => {
      return service.loseBorrow(id);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ReactQueryKeys.ALL_ITEMS(),
      });
    },
  });

  const foundBorrow = useMutation({
    mutationFn: async (id: number) => {
      return service.foundBorrow(id);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ReactQueryKeys.ALL_ITEMS(),
      });
    },
  });

  return {
    borrow,
    returnBorrow,
    cancelBorrow,
    cancelReturn,
    prolongBorrow,
    loseBorrow,
    foundBorrow,
  };
};
