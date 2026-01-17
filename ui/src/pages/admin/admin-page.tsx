import Fetch from "@/components/fetch";
import { useSession } from "@/hooks/use-session";
import { Navigate } from "react-router-dom";
import { useBorrowedItemsLibrarian } from "@/hooks/use-borrowed-items-librarian";
import { AdminPageTable } from "./components/admin-page-table";

export const AdminPage = () => {
  const {
    borrowedItems,
    acceptBorrow,
    acceptReturn,
    forceProlong,
    acceptLostPayment,
    acceptOverdueReturn,
  } = useBorrowedItemsLibrarian();

  const { session } = useSession();

  if (!session?.user) {
    return <Navigate to="/sign-in" />;
  }

  return (
    <Fetch
      queries={{ borrowedItems }}
      renderData={({ borrowedItems }) => (
        <AdminPageTable
          data={borrowedItems}
          actions={{
            acceptBorrow: acceptBorrow.mutate,
            acceptReturn: acceptReturn.mutate,
            forceProlong: forceProlong.mutate,
            acceptLostPayment: acceptLostPayment.mutate,
            acceptOverdueReturn: acceptOverdueReturn.mutate,
          }}
        />
      )}
    />
  );
};
