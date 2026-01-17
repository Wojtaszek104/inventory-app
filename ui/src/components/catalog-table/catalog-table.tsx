import {
  ColumnFiltersState,
  getCoreRowModel,
  getFilteredRowModel,
  getSortedRowModel,
  useReactTable,
} from "@tanstack/react-table";
import { useDebouncedCallback } from "use-debounce";
import { DataTablePagination } from "../ui/data-table-pagination";
import { useState } from "react";
import { DataTableRenderer } from "../ui/data-table-renderer";
import { DataTableProps } from "../ui/data-table";
import { columns } from "./catalog-table-columns";
import clsx from "clsx";
import { Input } from "../ui/input";
import { usePagination } from "@/hooks/use-pagination";
import { useSearchParams } from "react-router-dom";
import { useSession } from "@/hooks/use-session";
import { setSorting } from "@/utils/table";
import { GetItemResponse } from "@ionajda/inventory-api";

export function CatalogTable<TValue>({
  data,
  cursor,
  onClickDeleteItem,
  onClickBorrowItem,
}: Omit<DataTableProps<GetItemResponse, TValue>, "columns"> & {
  onClickDeleteItem: (id: number) => void;
  onClickBorrowItem: (id: number) => void;
  cursor: {
    totalPages: number;
    totalItems: number;
  };
}) {
  const { session } = useSession();

  const { pagination, setPagination } = usePagination();

  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([]);

  const [isNameFilterVisible, setIsNameFilterVisible] = useState(false);

  const [params, setParams] = useSearchParams();

  const sort = params.get("sort") ?? "name";
  const order = params.get("order") ?? "asc";
  const sorting = sort ? [{ id: sort, desc: order === "desc" }] : [];

  const table = useReactTable({
    data,
    columns: columns({
      onClickDeleteItem,
      onClickBorrowItem,
      setIsNameFilterVisible,
      isNameFilterVisible,
      permissions: {
        edit: session?.user?.user_metadata?.role === "librarian",
        delete: session?.user?.user_metadata?.role === "librarian",
        borrow: !!session?.user,
      },
    }),
    manualPagination: true,
    manualSorting: true,
    pageCount: cursor.totalPages,
    rowCount: cursor.totalItems,
    getCoreRowModel: getCoreRowModel(),
    onSortingChange: (v) => setSorting(v, setParams),
    getSortedRowModel: getSortedRowModel(),
    onColumnFiltersChange: setColumnFilters,
    getFilteredRowModel: getFilteredRowModel(),
    onPaginationChange: setPagination,
    state: {
      pagination,
      sorting,
      columnFilters,
    },
  });

  const debounced = useDebouncedCallback((value: string) => {
    table.getColumn("name")?.setFilterValue(value);
  });

  return (
    <div className="flex flex-col gap-2 h-full">
      <div
        className={clsx(
          "flex, items-center",
          isNameFilterVisible ? "" : "hidden"
        )}
      >
        <Input
          placeholder="Filtruj książki po nazwie..."
          value={(table.getColumn("name")?.getFilterValue() as string) ?? ""}
          onChange={(event) => {
            debounced(event.target.value);
          }}
        />
      </div>
      <DataTableRenderer table={table} />
      <DataTablePagination table={table} />
    </div>
  );
}
