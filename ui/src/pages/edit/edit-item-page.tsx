import { Navigate, useSearchParams } from "react-router-dom";

import { useItem } from "@/hooks/use-item";
import Fetch from "@/components/fetch";
import { EditItemForm } from "./components/edit-item-form";

export const EditItemPage = () => {
  const [params] = useSearchParams();
  const itemId = params.get("itemId");

  const item = useItem(parseInt(itemId || ""));

  if (!itemId) {
    return <Navigate to="/catalog" />;
  }

  return (
    <Fetch
      queries={{ item: item.query }}
      renderData={({ item }) => <EditItemForm item={item} />}
    />
  );
};
