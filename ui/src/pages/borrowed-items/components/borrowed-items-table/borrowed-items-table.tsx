import { getCoreRowModel, useReactTable } from "@tanstack/react-table";
import { columns } from "./borrowed-items-table-columns";
import { BorrowItemMutations } from "@/hooks/use-borrow-item";
import { GetBorrowedItemsResponse } from "@ionajda/inventory-api";
import { DataTableProps } from "@/components/ui/data-table";
import { DataTableRenderer } from "@/components/ui/data-table-renderer";

export function BorrowedItemsTable<TValue>({
  data,
  actions,
}: Omit<DataTableProps<GetBorrowedItemsResponse[0], TValue>, "columns"> & {
  actions: BorrowItemMutations;
}) {
  const table = useReactTable({
    data,
    getCoreRowModel: getCoreRowModel(),
    columns: columns({
      actions,
    }),
  });

  return (
    <div className="flex flex-col gap-2 h-full">
      <DataTableRenderer
        table={table}
        className="border-hidden"
        classNameHead="[&:not(:last-child)]:border-l"
      />
    </div>
  );
}
