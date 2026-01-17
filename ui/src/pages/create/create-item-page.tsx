import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useNavigate, useSearchParams } from "react-router-dom";
import { CREATE_ITEM_SCHEMA, Category } from "@ionajda/inventory-api";
import { useItemMutations } from "@/hooks/use-item-mutations";
import { CategorySelector } from "@/components/category-selector";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { LoaderCircleIcon } from "lucide-react";
import { handleFormValidationError } from "@/utils/handle-form-validation-error";
import { useToast } from "@/components/ui/use-toast";
import {
  Form,
  FormField,
  FormItem,
  FormLabel,
  FormControl,
  FormDescription,
  FormMessage,
} from "@/components/ui/form";
import { Textarea } from "@/components/ui/textarea";
import { ComboboxSearchInfinite } from "../catalog/components/combobox-search-infinite";
import { useAuthorSearch } from "@/hooks/use-author-search";
import { listCategories } from "@/sync/categories-service";
import { useQuery } from "@tanstack/react-query";
import { z } from "zod";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";

type FormData = z.infer<typeof CREATE_ITEM_SCHEMA>;

export const CreateItemPage = () => {
  const navigate = useNavigate();
  const toast = useToast();

  const form = useForm<FormData>({
    resolver: zodResolver(CREATE_ITEM_SCHEMA),
    defaultValues: {
      categories: [{ id: 11, name: "Nieznana" }],
    },
  });

  const {
    register,
    watch,
    handleSubmit,
    formState: { errors },
    setError,
  } = form;

  const { createItemMutation } = useItemMutations();

  const categories = watch("categories");

  const onSubmit = handleSubmit(async (data) => {
    createItemMutation.mutate(data, {
      // onError: (error: any) => {
      //   handleFormValidationError({ error }, { setError });
      // },
      onSuccess: ({ id }) => {
        navigate(`/catalog/items?itemId=${id}`);
      },
    });
  });

  const { foundAuthors, setAuthorSearch } = useAuthorSearch();

  const { data: categoriesData, isLoading } = useQuery({
    queryKey: ["categories"],
    queryFn: listCategories,
  });

  const [authorType, setAuthorType] = useState<"existing" | "new">("existing");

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
            {authorType === "existing" ? (
              <FormField
                control={form.control}
                name="authorId"
                shouldUnregister
                render={({ field }) => {
                  return (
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
                              value={authorType}
                              onCheckedChange={() => {
                                field.onChange(null);
                                setAuthorSearch("");
                                setAuthorType("new");
                              }}
                            />
                          </div>
                        </div>
                      </FormLabel>
                      <FormControl>
                        <ComboboxSearchInfinite
                          hasMore={foundAuthors.hasNextPage}
                          isLoading={foundAuthors.isLoading}
                          onInput={setAuthorSearch}
                          isFetchingNextPage={foundAuthors.isFetchingNextPage}
                          options={[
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
                          {...field}
                          value={field.value?.toString() || ""}
                          onChange={(v) => {
                            field.onChange(+v);
                          }}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  );
                }}
              />
            ) : (
              <FormField
                control={form.control}
                name="authorName"
                render={({ field }) => {
                  return (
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
                              value={authorType}
                              onCheckedChange={() => {
                                field.onChange(null);
                                setAuthorType("existing");
                              }}
                            />
                          </div>
                        </div>
                      </FormLabel>
                      <FormControl>
                        <Input
                          type="text"
                          placeholder="Wprowadź imie autora..."
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  );
                }}
              />
            )}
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
              disabled={createItemMutation.isPending}
            >
              {createItemMutation.isPending ? (
                <LoaderCircleIcon className="mr-2 h-4 w-4 animate-spin" />
              ) : null}
              Dodaj książkę
            </Button>
          </form>
        </Form>
      </div>
    </div>
  );
};
