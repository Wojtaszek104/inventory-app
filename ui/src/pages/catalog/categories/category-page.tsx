import { Link, Navigate, useNavigate, useSearchParams } from "react-router-dom";
import { useForm } from "react-hook-form";
import { allowDebug } from "@/utils/allow-debug";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { LoaderCircleIcon, TrashIcon, PencilIcon } from "lucide-react";
import { ItemInCategory } from "@/components/item-in-category";
import Fetch from "@/components/fetch";
import { useCategory } from "@/hooks/use-category";
import { useCategoryMutations } from "@/hooks/use-category-mutations";
import { handleFormValidationError } from "@/utils/handle-form-validation-error";
import { cn } from "@/utils";
import { useSession } from "@/hooks/use-session";
import { useToast } from "@/components/ui/use-toast";
import { DELETE_CATEGORY_CONFLICT_SCHEMA } from "@ionajda/inventory-api";

export const CategoryPage = () => {
  const { session } = useSession();
  const toast = useToast();
  const [params] = useSearchParams();
  const id =
    params.get("categoryId") !== undefined
      ? parseInt(params.get("categoryId")!)
      : null;

  if (id === null) {
    return <Navigate to="/catalog" />;
  }

  const category = useCategory(id);

  const navigate = useNavigate();

  const [itemsError, setItemsError] = useState<
    readonly { id: number }[] | null
  >(null);

  const {
    handleSubmit,
    formState: { errors },
    setError,
  } = useForm();

  const { deleteCategoryMutation } = useCategoryMutations();

  const onClickDeleteCategory = handleSubmit(async () => {
    if (session?.user?.user_metadata?.role !== "librarian") {
      toast.toast({
        description: "Brak uprawnień do usunięcia kategorii.",
        variant: "destructive",
      });
      return;
    }
    deleteCategoryMutation.mutate(id, {
      onError(error, _, __) {
        if (allowDebug()) {
        }
        const validationResult = handleFormValidationError(
          { error },
          { setError },
          {
            DELETE_CATEGORY_CONFLICT: DELETE_CATEGORY_CONFLICT_SCHEMA,
          }
        );
        if (validationResult.DELETE_CATEGORY_CONFLICT) {
          setItemsError(validationResult.DELETE_CATEGORY_CONFLICT.items);
        }
      },
      onSuccess() {
        navigate("/catalog");
      },
    });
  });

  return (
    <Fetch
      queries={{ category: category.query }}
      renderData={({ category }) => {
        return (
          <div className="flex flex-col h-full">
            <div className="flex items-center gap-4 mb-4">
              <h2 className="text-xl">{category.name}</h2>
              <div className="flex gap-2 items-center">
                {session?.user?.user_metadata?.role === "librarian" && (
                  <Link to={`/edit/category?categoryId=${category.id}`}>
                    <Button className="h-8 w-8" variant="outline" size="icon">
                      <PencilIcon className="w-4 h-4" />
                    </Button>
                  </Link>
                )}
                {session?.user?.user_metadata?.role === "librarian" && (
                  <form onSubmit={onClickDeleteCategory}>
                    <Button
                      disabled={deleteCategoryMutation.isPending}
                      className="h-8 w-8"
                      variant="outline"
                      size="icon"
                    >
                      {deleteCategoryMutation.isPending ? (
                        <LoaderCircleIcon className="w-4 h-4 animate-spin" />
                      ) : (
                        <TrashIcon className="w-4 h-4" />
                      )}
                    </Button>
                  </form>
                )}
              </div>
            </div>
            <div className="overflow-auto pr-4 flex-wrap flex gap-4 pb-4">
              {category.items.map((item) => (
                <Link
                  className="flex-1"
                  to={`/catalog/items?itemId=${item.id}`}
                  key={item.id}
                >
                  <ItemInCategory
                    key={item.id}
                    item={item}
                    className={cn(
                      itemsError?.find((_item) => _item.id === item.id) &&
                        "text-destructive border-destructive",
                      "min-w-72 h-full flex flex-col"
                    )}
                  />
                </Link>
              ))}
            </div>
            {errors.root && (
              <span className="pt-4 text-destructive border-destructive">
                {errors.root.message}
              </span>
            )}
          </div>
        );
      }}
    />
  );
};
