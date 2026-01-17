import { Navigate, useSearchParams } from "react-router-dom";
import { useCategory } from "@/hooks/use-category";
import Fetch from "@/components/fetch";
import { EditCategoryForm } from "./components/edit-category-form";

export const EditCategoryPage = () => {
  const [params] = useSearchParams();
  const id = params.get("categoryId");

  const category = useCategory(parseInt(id || ""));

  if (!id) {
    return <Navigate to="/catalog" />;
  }

  return (
    <Fetch
      queries={{ category: category.query }}
      renderData={({ category }) => <EditCategoryForm category={category} />}
    />
  );
};
