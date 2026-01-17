import Fetch from "@/components/fetch";
import { useItems } from "@/hooks/use-items";
import { useItemMutations } from "@/hooks/use-item-mutations";
import { useToast } from "@/components/ui/use-toast";
import { CatalogTable } from "@/components/catalog-table/catalog-table";
import { CheckIcon, LoaderCircleIcon } from "lucide-react";
import { usePagination } from "@/hooks/use-pagination";
import { useSearchParams } from "react-router-dom";
import { SearchBox } from "@/components/search-box";
import { useState } from "react";
import { useSession } from "@/hooks/use-session";
import { useDebouncedCallback } from "use-debounce";
import { useBorrowItem } from "@/hooks/use-borrow-item";
import { ComboboxSearch } from "./components/category-select";
import { useCategories } from "@/hooks/use-search-categories";
import { ComboboxSearchInfinite } from "./components/combobox-search-infinite";
import { useAuthorSearch } from "@/hooks/use-author-search";

export const CatalogPage = () => {
  const { pagination } = usePagination();
  const [params, setParams] = useSearchParams();
  const { session } = useSession();

  const sort = params.get("sort") ?? "name";
  const order = params.get("order") ?? "asc";
  const search = params.get("search") ?? "";
  const category = params.get("category") ?? "";
  const sorting = sort ? [{ id: sort, desc: order === "desc" }] : [];
  const author = params.get("author") ?? "";

  const [searchState, setSearchState] = useState(search);

  const { borrow } = useBorrowItem();

  const { query: itemsQuery } = useItems({
    pagination,
    sorting,
    search,
    category,
    author,
  });

  const { foundAuthors, setAuthorSearch, authorSearch } = useAuthorSearch();

  const { categories, query: categoriesQuery } = useCategories();

  const { deleteItemMutation } = useItemMutations();

  const toast = useToast();

  const onClickDeleteItem = (id: number) => {
    if (session?.user?.user_metadata?.role !== "librarian") {
      toast.toast({
        description: "Brak uprawnień do usunięcia książki.",
        variant: "destructive",
      });
      return;
    }
    const deletingItemToast = toast.toast({
      description: (
        <div className="flex gap-2 items-center">
          <LoaderCircleIcon className="animate-spin" />
          Usuwanie książki...
        </div>
      ),
    });
    return deleteItemMutation.mutate(id, {
      onSuccess: () => {
        deletingItemToast.update({
          id: deletingItemToast.id,
          description: (
            <div className="flex gap-2 items-center">
              <CheckIcon />
              Książka została usunięta.
            </div>
          ),
        });
        setTimeout(() => {
          deletingItemToast.dismiss();
        }, 3000);
      },
      onError: (error) => {
        deletingItemToast.update({
          id: deletingItemToast.id,
          description: error.message,
          variant: "destructive",
        });
      },
    });
  };

  const onClickBorrowItem = async (id: number) => {
    if (!session) {
      return;
    }
    const msg = await borrow.mutateAsync({ itemId: id });
    toast.toast({
      description: msg.message,
      variant: "default",
    });
  };

  const handleSearch = useDebouncedCallback((searchTerm: string) => {
    setParams((params) => {
      if (searchTerm === "") {
        params.delete("search");
        return params;
      }
      if (searchTerm.length > 1) {
        params.set("search", searchTerm);
      }
      return params;
    });
  }, 200);

  return (
    <>
      {session?.user && (
        <div className="text-xl font-semibold">Witaj, {session.user.email}</div>
      )}
      <div className="gap-2 my-4 flex items-center flex-wrap">
        <ComboboxSearch
          options={[
            {
              value: "",
              label: "Dowolna kategoria",
            },
            ...(categories?.map((c) => ({
              value: c.name,
              label: c.name,
            })) || []),
          ]}
          isLoading={categoriesQuery.isLoading}
          selectLabel="kategorie"
          itemLabel="kategorii"
          value={category}
          onChange={(v) => {
            setParams((params) => {
              if (v === "") {
                params.delete("category");
                return params;
              }
              params.set("category", v);
              return params;
            });
          }}
        />
        <ComboboxSearchInfinite
          hasMore={foundAuthors.hasNextPage}
          isLoading={foundAuthors.isLoading}
          isFetchingNextPage={foundAuthors.isFetchingNextPage}
          options={[
            {
              label: "Dowolny autor",
              value: "",
            },
            // If there is an author in the query params, and the author is not found in the foundAuthors data, then add the author to the options
            ...(author &&
            itemsQuery.data?.data.length &&
            !foundAuthors.data?.pages.find((p) =>
              p.authors.some((a) => a.id.toString() === author)
            )
              ? [
                  {
                    label: itemsQuery.data.data[0].author.name,
                    value: author,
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
          value={author}
          loadNextPage={() => foundAuthors.fetchNextPage()}
          onChange={(v) => {
            setParams((params) => {
              if (v === "") {
                params.delete("author");
                return params;
              }
              params.set("author", v);
              return params;
            });
          }}
          onInput={setAuthorSearch}
          searchValue={authorSearch}
        />
        <SearchBox
          search={searchState}
          setSearch={setSearchState}
          onSearch={handleSearch}
        />
      </div>
      <Fetch
        queries={{ items: itemsQuery }}
        renderData={({ items }) => {
          return (
            <>
              <CatalogTable
                data={items?.data || []}
                cursor={{
                  totalItems: items?.totalItems ?? 0,
                  totalPages: items?.totalPages ?? 0,
                }}
                onClickDeleteItem={onClickDeleteItem}
                onClickBorrowItem={onClickBorrowItem}
              />
            </>
          );
        }}
      />
    </>
  );
};
