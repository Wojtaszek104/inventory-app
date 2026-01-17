import { Button } from "@/components/ui/button";
import {
  Form,
  FormField,
  FormItem,
  FormLabel,
  FormControl,
  FormDescription,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { useCategoryMutations } from "@/hooks/use-category-mutations";
import { useInfiniteItems } from "@/hooks/use-infinite-items";
import { useLocation } from "@/hooks/use-location";
import { ComboboxSearchInfiniteMulti } from "@/pages/catalog/components/combobox-search-infinite-multi";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  Category,
  GetItemsResponse,
  UPDATE_CATEGORY_SCHEMA,
} from "@ionajda/inventory-api";
import { ITEM_SCHEMA } from "@ionajda/inventory-api/src/models/models";
import { LoaderCircleIcon } from "lucide-react";
import { useState, useRef, useEffect } from "react";
import { useForm } from "react-hook-form";
import { useDebouncedCallback } from "use-debounce";
import { z } from "zod";

type Props = {
  category: Omit<Category, "items"> & {
    items: z.infer<typeof ITEM_SCHEMA>[];
  };
};

type FormData = z.infer<typeof UPDATE_CATEGORY_SCHEMA>;

export const EditCategoryForm = (props: Props) => {
  const { navigate } = useLocation();

  const form = useForm<FormData>({
    resolver: zodResolver(UPDATE_CATEGORY_SCHEMA),
    defaultValues: {
      ...props.category,
      items: props.category.items.map((i) => i.id),
    },
  });

  const { updateCategoryMutation } = useCategoryMutations();

  const onSubmit = form.handleSubmit((data) => {
    return updateCategoryMutation.mutate(
      {
        data: {
          ...data,
        },
      },
      {
        onSuccess: () => {
          navigate(`/catalog/categories?categoryId=${data.id}`);
        },
      }
    );
  });

  const [query, setQuery] = useState("");
  const handleQuery = useDebouncedCallback((v: string) => {
    setQuery(v);
  }, 200);
  const { infiniteItems } = useInfiniteItems({ search: query });
  const infiniteItemsData =
    infiniteItems.data?.pages.flatMap((p) => p.data) || [];
  const infiniteItemsCached = useRef<
    Record<number, GetItemsResponse["data"][0]>
  >({
    ...Object.fromEntries(props.category.items.map((i) => [i.id, i])),
    ...Object.fromEntries(infiniteItemsData.map((i) => [i.id, i])),
  });
  useEffect(() => {
    infiniteItemsData.forEach((i) => {
      infiniteItemsCached.current[i.id] = i;
    });
  }, [infiniteItems.data]);

  return (
    <div className="mt-4 flex flex-col">
      <div className="flex">
        <Form {...form}>
          <form onSubmit={onSubmit} className="space-y-4 flex-1 max-w-xl">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => {
                return (
                  <FormItem>
                    <FormLabel>Nazwa</FormLabel>
                    <FormControl>
                      <Input type="text" {...field} />
                    </FormControl>
                    <FormDescription>
                      Nazwa dla nowej kategorii książek
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                );
              }}
            />
            <FormField
              control={form.control}
              name="items"
              render={({ field }) => {
                return (
                  <FormItem className="flex-col flex">
                    <FormLabel>Książki</FormLabel>
                    <FormControl>
                      <ComboboxSearchInfiniteMulti
                        isFetchingNextPage={infiniteItems.isFetchingNextPage}
                        hasMore={infiniteItems.hasNextPage}
                        loadNextPage={() => infiniteItems.fetchNextPage()}
                        onInput={handleQuery}
                        options={
                          infiniteItems.data?.pages.flatMap((p) =>
                            p.data.map((i) => ({
                              value: i.id.toString(),
                              label: i.name,
                            }))
                          ) || []
                        }
                        cachedOptions={Object.values(
                          infiniteItemsCached.current
                        ).map((o) => ({
                          value: o.id.toString(),
                          label: o.name,
                        }))}
                        onChange={(selected) => {
                          form.setValue(
                            "items",
                            selected.map((option) => +option)
                          );
                        }}
                        isLoading={infiniteItems.isLoading}
                        selectLabel="książki"
                        itemLabel="książki"
                        value={field.value?.map((v) => v.toString()) || []}
                      />
                    </FormControl>
                    <FormDescription>
                      Książki do nowej kategorii
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                );
              }}
            />
            <Button
              type="submit"
              className="w-full"
              disabled={updateCategoryMutation.isPending}
            >
              {updateCategoryMutation.isPending ? (
                <LoaderCircleIcon className="mr-2 h-4 w-4 animate-spin" />
              ) : null}
              Edytuj kategorię
            </Button>
          </form>
        </Form>
      </div>
    </div>
  );
};
