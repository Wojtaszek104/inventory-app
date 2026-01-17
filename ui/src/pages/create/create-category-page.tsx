import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { handleFormValidationError } from "@/utils/handle-form-validation-error";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { LoaderCircleIcon } from "lucide-react";
import { z } from "zod";
import {
  CREATE_CATEGORY_SCHEMA,
  GetItemsResponse,
} from "@ionajda/inventory-api";
import { useCategoryMutations } from "@/hooks/use-category-mutations";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { ComboboxSearchInfiniteMulti } from "../catalog/components/combobox-search-infinite-multi";
import { useInfiniteItems } from "@/hooks/use-infinite-items";
import { useEffect, useRef, useState } from "react";
import { useDebouncedCallback } from "use-debounce";
import { useNavigate } from "react-router-dom";

export const CreateCategoryPage = () => {
  const navigate = useNavigate();
  const form = useForm<z.infer<typeof CREATE_CATEGORY_SCHEMA>>({
    resolver: zodResolver(CREATE_CATEGORY_SCHEMA),
  });

  const {
    handleSubmit,
    // register,
    formState: { errors },
    setError,
    setValue,
  } = form;

  const { createCategoryMutation } = useCategoryMutations();

  const onSubmit = handleSubmit(async (data) => {
    createCategoryMutation.mutate(data, {
      onError(error, _, __) {
        handleFormValidationError({ error }, { setError });
      },
      onSuccess({ id }) {
        navigate(`/catalog/categories?categoryId=${id}`);
      },
    });
  });

  // link: edit-category-page, TODO: refactor.
  const [query, setQuery] = useState("");
  const handleQuery = useDebouncedCallback((v: string) => {
    setQuery(v);
  }, 200);
  const { infiniteItems } = useInfiniteItems({ search: query });
  const infiniteItemsData =
    infiniteItems.data?.pages.flatMap((p) => p.data) || [];
  const infiniteItemsCached = useRef<
    Record<number, GetItemsResponse["data"][0]>
  >(Object.fromEntries(infiniteItemsData.map((i) => [i.id, i])));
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
                          setValue(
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
              disabled={createCategoryMutation.isPending}
            >
              {createCategoryMutation.isPending ? (
                <LoaderCircleIcon className="mr-2 h-4 w-4 animate-spin" />
              ) : null}
              Dodaj kategorię
            </Button>
          </form>
        </Form>
      </div>
    </div>
  );
};
