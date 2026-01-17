import { ReactQueryKeys } from "@/utils/react-query";
import { useQuery } from "@tanstack/react-query";
import { useSession } from "./use-session";
import { getBorrowedItems } from "@/sync/borrowed-items-service";

export const useBorrowedItems = () => {
  const { session } = useSession();
  const itemsBorrowed = useQuery({
    queryKey: ReactQueryKeys.BORROWED_ITEMS(),
    queryFn: async () => {
      return getBorrowedItems();
    },
    enabled: !!session?.user?.id,
  });

  return {
    query: itemsBorrowed,
    data: itemsBorrowed.data,
    refetch: itemsBorrowed.refetch,
  };
};
