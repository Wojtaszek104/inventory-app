import { Navigate, useNavigate, useSearchParams } from "react-router-dom";
import { useItem } from "@/hooks/use-item";
import { Item } from "@/components/item";
import Fetch from "@/components/fetch";
import { useSession } from "@/hooks/use-session";
import { useBorrowItem } from "@/hooks/use-borrow-item";
import { useItemMutations } from "@/hooks/use-item-mutations";

export const ItemPage = () => {
  const [params] = useSearchParams();

  const id = params.get("itemId") ? parseInt(params.get("itemId")!) : null;

  const { deleteItemMutation } = useItemMutations();
  const { query } = useItem(id);
  const { session } = useSession();
  const navigate = useNavigate();

  const { borrow } = useBorrowItem();

  if (!id) {
    return <Navigate to="/catalog" />;
  }

  const onClickDeleteItem = (id: number) => {
    deleteItemMutation.mutate(id, {
      onSuccess() {
        navigate("/catalog");
      },
    });
  };

  const onClickBorrowItem = async (id: number) => {
    borrow.mutate({ itemId: id });
  };
  borrow;

  return (
    <Fetch
      queries={{ item: query }}
      renderData={({ item }) => {
        return (
          <Item
            item={item}
            handleDelete={onClickDeleteItem}
            handleBorrow={onClickBorrowItem}
            isLoadingDelete={deleteItemMutation.isPending}
            isLoadingBorrow={borrow.isPending}
            permissions={{
              borrow: session?.user ? true : false,
              edit: session?.user?.user_metadata?.role === "librarian",
              delete: session?.user?.user_metadata?.role === "librarian",
            }}
          />
        );
      }}
    />
  );
};
