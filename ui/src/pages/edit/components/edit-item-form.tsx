import { useEffect, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useNavigate } from "react-router-dom";
import { useItemMutations } from "@/hooks/use-item-mutations";
import { CategorySelector } from "@/components/category-selector";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { LoaderCircleIcon } from "lucide-react";
import {
  Form,
  FormField,
  FormItem,
  FormLabel,
  FormControl,
  FormMessage,
} from "@/components/ui/form";
import { Textarea } from "@/components/ui/textarea";
import { useAuthorSearch } from "@/hooks/use-author-search";
import { listCategories } from "@/sync/categories-service";
import { useQuery } from "@tanstack/react-query";
import { z } from "zod";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { ComboboxSearchInfinite } from "@/pages/catalog/components/combobox-search-infinite";
import { GetItemsResponse, UPDATE_ITEM_SCHEMA } from "@ionajda/inventory-api";

type FormData = z.infer<typeof UPDATE_ITEM_SCHEMA>;

export const EditItemForm = ({
  item,
}: {
  item: GetItemsResponse["data"][0];
}) => {
  const navigate = useNavigate();

  const form = useForm<FormData>({
    resolver: zodResolver(UPDATE_ITEM_SCHEMA),
    defaultValues: {
      ...item,
      authorId: item.author?.id,
      authorName: "",
      categories: item.categories || [],
    },
  });

  const {
    register,
    watch,
    handleSubmit,
    formState: { errors },
    setError,
  } = form;

  const { updateItemMutation } = useItemMutations();

  const categories = watch("categories");

  const onSubmit = handleSubmit((data) => {
    return updateItemMutation.mutate(
      {
        data: {
          ...data,
          authorId: authorType === "new" ? undefined : data.authorId,
        },
      },
      {
        // onError: (error: any) => {
        //   handleFormValidationError({ error }, { setError });
        // },
        onSuccess: ({ id }) => {
          navigate(`/catalog/items?itemId=${id}`);
        },
      }
    );
  });

  const { foundAuthors, setAuthorSearch, authorSearch } = useAuthorSearch();
  const foundAuthorsData =
    foundAuthors.data?.pages.flatMap((p) => p.authors) || [];
  const foundAuthorsCache = useRef<Record<number, string>>({
    [item.author.id]: item.author.name,
  });
  useEffect(() => {
    foundAuthorsData.forEach((a) => {
      foundAuthorsCache.current[a.id] = a.name;
    });
  }, [foundAuthorsData]);

  const { data: categoriesData, isLoading } = useQuery({
    queryKey: ["categories"],
    queryFn: listCategories,
  });

  const [authorType, setAuthorType] = useState<"existing" | "new">("existing");

  const id = form.watch("authorId");
  const name = form.watch("authorName");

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
                    <FormLabel>Tytuł</FormLabel>
                    <FormControl>
                      <Input type="text" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                );
              }}
            />
            <FormField
              control={form.control}
              name="description"
              render={({ field }) => {
                return (
                  <FormItem>
                    <FormLabel>Opis</FormLabel>
                    <FormControl>
                      <Textarea {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                );
              }}
            />
            <FormField
              control={form.control}
              name="quantity"
              render={({ field }) => {
                return (
                  <FormItem>
                    <FormLabel>Ilość dostępnych egzemplarzy</FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        min={0}
                        {...field}
                        onChange={(v) => {
                          field.onChange(+v.target.value);
                        }}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                );
              }}
            />
            <FormItem className="flex flex-col">
              <FormLabel>
                <div className="flex items-center justify-between gap-2">
                  Autor
                  <div className="flex space-x-2 items-center">
                    <Label htmlFor="author-type" className="text-xs">
                      Utwórz
                    </Label>
                    <Switch
                      id="author-type"
                      checked={authorType === "new"}
                      onCheckedChange={() => {
                        if (authorType === "existing") {
                          // setAuthorSearch("");
                          setAuthorType("new");
                        } else {
                          setAuthorType("existing");
                        }
                      }}
                    />
                  </div>
                </div>
              </FormLabel>
              {authorType === "existing" ? (
                <FormField
                  rules={{
                    required: "Autor jest wymagany",
                  }}
                  key={authorType}
                  control={form.control}
                  name="authorId"
                  render={({ field }) => {
                    console.log(
                      foundAuthors.data?.pages.flatMap((p) =>
                        p.authors.map((a) => ({
                          value: a.id.toString(),
                          label: a.name,
                        }))
                      )
                    );
                    return (
                      <FormControl>
                        <ComboboxSearchInfinite
                          hasMore={foundAuthors.hasNextPage}
                          isLoading={foundAuthors.isLoading}
                          onInput={setAuthorSearch}
                          isFetchingNextPage={foundAuthors.isFetchingNextPage}
                          options={[
                            ...(field.value &&
                            !foundAuthorsData.find((a) => a.id === field.value)
                              ? [
                                  {
                                    value: field.value.toString(),
                                    label:
                                      foundAuthorsCache.current[
                                        field.value as number
                                      ],
                                  },
                                ]
                              : []),
                            ...(foundAuthors.data?.pages.flatMap((p) =>
                              p.authors.map((a) => ({
                                value: a.id.toString(),
                                label: a.name,
                              }))
                            ) || []),
                          ]}
                          selectLabel="autora"
                          itemLabel="autora"
                          loadNextPage={() => foundAuthors.fetchNextPage()}
                          {...form.register("authorId")}
                          value={field.value?.toString() || ""}
                          searchValue={authorSearch}
                          onChange={(v) => {
                            field.onChange(+v);
                          }}
                        />
                      </FormControl>
                    );
                  }}
                />
              ) : (
                <FormField
                  key={authorType}
                  control={form.control}
                  name="authorName"
                  rules={{
                    required: "Autor jest wymagany",
                  }}
                  render={({ field }) => {
                    return (
                      <FormControl>
                        <Input
                          type="text"
                          placeholder="Wprowadź imie autora..."
                          {...field}
                        />
                      </FormControl>
                    );
                  }}
                />
              )}
            </FormItem>
            <FormField
              control={form.control}
              name="categories"
              render={({ field }) => {
                return (
                  <FormItem className="flex flex-col">
                    <FormLabel>
                      {" "}
                      <div className="flex gap-2 items-center">
                        Kategorie{" "}
                        {isLoading ? (
                          <LoaderCircleIcon className="h-3 w-3 animate-spin" />
                        ) : null}
                      </div>
                    </FormLabel>
                    <FormControl>
                      <CategorySelector
                        categories={categoriesData || []}
                        value={categories}
                        onChange={field.onChange}
                      />
                    </FormControl>
                  </FormItem>
                );
              }}
            />
            <Button
              type="submit"
              className="w-full"
              disabled={updateItemMutation.isPending}
            >
              {updateItemMutation.isPending ? (
                <LoaderCircleIcon className="mr-2 h-4 w-4 animate-spin" />
              ) : null}
              Edytuj książkę
            </Button>
          </form>
        </Form>
      </div>
    </div>
  );
};
