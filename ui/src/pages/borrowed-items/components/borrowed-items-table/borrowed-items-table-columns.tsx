import { createColumnHelper } from "@tanstack/react-table";
import {
  MoreHorizontal,
  EyeIcon,
  TrashIcon,
  ArrowLeft,
  TimerIcon,
} from "lucide-react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import dayjs from "dayjs";
import { BorrowItemMutations } from "@/hooks/use-borrow-item";
import { ExclamationTriangleIcon } from "@radix-ui/react-icons";
import { GetBorrowedItemsResponse } from "@ionajda/inventory-api";
import { BORROWED_ITEM_SCHEMA } from "@ionajda/inventory-api";

const columnHelper = createColumnHelper<GetBorrowedItemsResponse[0]>();

export const columns = ({ actions }: { actions: BorrowItemMutations }) => {
  return [
    columnHelper.group({
      header: "Książka",
      columns: [
        columnHelper.accessor("name", {
          header() {
            return <div className="flex items-center">Nazwa</div>;
          },
          cell({ row }) {
            return (
              <Link to={`/catalog/items?itemId=${row.original.book_id}`}>
                {row.original.name}
              </Link>
            );
          },
        }),
        columnHelper.accessor("author", {
          header() {
            return <div className="flex items-center">Autor</div>;
          },
          cell({ row }) {
            return row.original.author.name;
          },
        }),
      ],
    }),
    columnHelper.group({
      header: "Terminarz",
      columns: [
        columnHelper.accessor("borrowed_at", {
          header() {
            return <div className="flex items-center">Wypożyczenie</div>;
          },
          cell({ row }) {
            return formatDate(row.original.borrowed_at);
          },
        }),
        columnHelper.accessor("return_date", {
          header() {
            return <div className="flex items-center">Termin zwrotu</div>;
          },
          cell({ row }) {
            return formatDate(row.original.return_date);
          },
        }),
        columnHelper.accessor("returned_at", {
          header() {
            return <div className="flex items-center">Zwrócona</div>;
          },
          cell({ row }) {
            return formatDate(row.original.returned_at);
          },
        }),
      ],
    }),
    columnHelper.accessor("book_status_message", {
      header() {
        return <div className="flex items-center">Status</div>;
      },
      cell({ row }) {
        if (row.original.book_status === "lost") {
          return (
            <span className="flex flex-wrap items-center gap-1 text-red-500">
              <ExclamationTriangleIcon className="w-4 h-4" />
              {row.original.book_status_message}
            </span>
          );
        }
        if (dayjs().isAfter(dayjs(row.original.return_date))) {
          if (row.original.book_status === "returned") {
            return (
              <span className="text-success">
                {row.original.book_status_message}
              </span>
            );
          } else {
            return (
              <span className="flex flex-wrap items-center gap-1 text-amber-500">
                <ExclamationTriangleIcon className="w-4 h-4" />
                {row.original.book_status_message}
              </span>
            );
          }
        }
        return row.original.book_status_message;
      },
    }),
    columnHelper.display({
      id: "actions",
      cell: ({ row }) => {
        const isOverdue = dayjs().isAfter(dayjs(row.original.return_date));
        return (
          <div className="w-4 ml-auto mr-4">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="h-8 w-8 p-0">
                  <span className="sr-only">Otwórz menu</span>
                  <MoreHorizontal className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuLabel>Akcje</DropdownMenuLabel>
                <Link to={`/catalog/items?itemId=${row.original.book_id}`}>
                  <DropdownMenuItem className="cursor-pointer">
                    <EyeIcon className="w-4 h4 mr-2" /> Zobacz
                  </DropdownMenuItem>
                </Link>
                {row.original.book_status === "processing_borrow" && (
                  <DropdownMenuItem
                    className="cursor-pointer"
                    onClick={() => actions.cancelBorrow(row.original.id)}
                  >
                    <TrashIcon className="w-4 h-4 mr-2" /> Anuluj wypożyczenie
                  </DropdownMenuItem>
                )}
                {row.original.book_status === "processing_return" && (
                  <DropdownMenuItem
                    className="cursor-pointer"
                    onClick={() => actions.cancelReturn(row.original.id)}
                  >
                    <TrashIcon className="w-4 h-4 mr-2" /> Anuluj zwrot
                  </DropdownMenuItem>
                )}
                {row.original.book_status === "borrowed" && (
                  <>
                    <DropdownMenuItem
                      className="cursor-pointer"
                      onClick={() => actions.prolongBorrow(row.original.id)}
                      disabled={isOverdue}
                    >
                      <TimerIcon className="w-4 h-4 mr-2" /> Przedłuż
                    </DropdownMenuItem>
                    <DropdownMenuItem
                      className="cursor-pointer"
                      onClick={() => actions.returnBorrow(row.original.id)}
                    >
                      <ArrowLeft className="w-4 h-4 mr-2" /> Zwróć
                    </DropdownMenuItem>
                    <DropdownMenuItem
                      className="cursor-pointer"
                      onClick={() => actions.loseBorrow(row.original.id)}
                    >
                      <ExclamationTriangleIcon className="w-4 h-4 mr-2" />{" "}
                      Zgubiona
                    </DropdownMenuItem>
                  </>
                )}
                {row.original.book_status === "lost" && (
                  <>
                    <DropdownMenuItem
                      className="cursor-pointer"
                      disabled={isOverdue}
                      onClick={() => actions.prolongBorrow(row.original.id)}
                    >
                      <TimerIcon className="w-4 h-4 mr-2" /> Przedłuż
                    </DropdownMenuItem>
                    <DropdownMenuItem
                      className="cursor-pointer"
                      onClick={() => actions.foundBorrow(row.original.id)}
                    >
                      <ExclamationTriangleIcon className="w-4 h-4 mr-2" />{" "}
                      Znaleziona
                    </DropdownMenuItem>
                  </>
                )}
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        );
      },
    }),
  ];
};

export const formatDate = (date?: Date | null) => {
  if (!date) {
    return "-";
  }
  return dayjs(date).format("YYYY-MM-DD");
};
