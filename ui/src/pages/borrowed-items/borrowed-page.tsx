import Fetch from "@/components/fetch";
import { useBorrowedItems } from "@/hooks/use-borrowed-items";
import { useBorrowItem } from "@/hooks/use-borrow-item";
import { useSession } from "@/hooks/use-session";
import { Navigate } from "react-router-dom";
import { BorrowedItemsTable } from "./components/borrowed-items-table/borrowed-items-table";

export const BorrowedItemsPage = () => {
  const { query } = useBorrowedItems();
  const borrowService = useBorrowItem();
  const { session } = useSession();

  if (!session?.user) {
    return <Navigate to="/sign-in" />;
  }

  return (
    <Fetch
      queries={{ borrowedItems: query }}
      renderData={({ borrowedItems }) => (
        <BorrowedItemsTable
          data={borrowedItems}
          actions={{
            returnBorrow: borrowService.returnBorrow.mutate,
            cancelReturn: borrowService.cancelReturn.mutate,
            cancelBorrow: borrowService.cancelBorrow.mutate,
            prolongBorrow: borrowService.prolongBorrow.mutate,
            loseBorrow: borrowService.loseBorrow.mutate,
            foundBorrow: borrowService.foundBorrow.mutate,
            borrow: borrowService.borrow.mutate,
          }}
        />
      )}
    />
  );
};
