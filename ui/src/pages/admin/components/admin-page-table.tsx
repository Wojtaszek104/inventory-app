import { GetBorrowedItemsLibrarianResponse } from "@ionajda/inventory-api";
import { BorrowedItemsLibrarianActions } from "@/sync/borrowed-items-librarian-service";
import { DataTableProps } from "@/components/ui/data-table";
import { getCoreRowModel, useReactTable } from "@tanstack/react-table";
import { DataTableRenderer } from "@/components/ui/data-table-renderer";
import { columns } from "./admin-page-table-columns";

type Props<TValue> = {
  data: GetBorrowedItemsLibrarianResponse;
  actions: BorrowedItemsLibrarianActions;
} & Omit<
  DataTableProps<GetBorrowedItemsLibrarianResponse[0], TValue>,
  "columns"
>;
export const AdminPageTable = <TValue,>({ data, actions }: Props<TValue>) => {
  const table = useReactTable({
    data,
    getCoreRowModel: getCoreRowModel(),
    columns: columns({
      actions,
    }),
    defaultColumn: {
      minSize: 280,
    },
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
};
