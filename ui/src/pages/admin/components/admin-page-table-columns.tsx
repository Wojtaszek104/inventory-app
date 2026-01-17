import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { formatDate } from "@/pages/borrowed-items/components/borrowed-items-table/borrowed-items-table-columns";
import { BorrowedItemsLibrarianActions } from "@/sync/borrowed-items-librarian-service";
import { GetBorrowedItemsLibrarianResponse } from "@ionajda/inventory-api";
import {
  ExclamationTriangleIcon,
  TimerIcon,
  TrashIcon,
} from "@radix-ui/react-icons";
import { createColumnHelper } from "@tanstack/react-table";
import dayjs from "dayjs";
import {
  MoreHorizontal,
  EyeIcon,
  ArrowLeft,
  CheckIcon,
  DollarSign,
} from "lucide-react";
import { Link } from "react-router-dom";

const columnHelper = createColumnHelper<GetBorrowedItemsLibrarianResponse[0]>();

export const columns = ({
  actions,
}: {
  actions: BorrowedItemsLibrarianActions;
}) => {
  return [
    columnHelper.accessor("user_email", {
      header: "Użytkownik",
      cell({ row }) {
        return row.original.user_email;
      },
    }),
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
              <ExclamationTriangleIcon className="min-w-4 h-4" />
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
                    onClick={() => actions.acceptBorrow(row.original.id)}
                  >
                    <CheckIcon className="w-4 h-4 mr-2" /> Potwierdź
                    wypożyczenie
                  </DropdownMenuItem>
                )}
                {!isOverdue &&
                  row.original.book_status === "processing_return" && (
                    <DropdownMenuItem
                      className="cursor-pointer"
                      onClick={() => actions.acceptReturn(row.original.id)}
                    >
                      <TrashIcon className="w-4 h-4 mr-2" /> Potwierdź zwrot
                    </DropdownMenuItem>
                  )}
                {row.original.book_status === "borrowed" && (
                  <>
                    <DropdownMenuItem
                      className="cursor-pointer"
                      onClick={() => actions.forceProlong(row.original.id)}
                    >
                      <TimerIcon className="w-4 h-4 mr-2" /> Przedłuż
                    </DropdownMenuItem>
                  </>
                )}
                {row.original.book_status === "lost" && (
                  <>
                    <DropdownMenuItem
                      className="cursor-pointer"
                      onClick={() => actions.acceptLostPayment(row.original.id)}
                    >
                      <DollarSign className="w-4 h-4 mr-2" /> Potwierdź
                      rozliczenie
                    </DropdownMenuItem>
                  </>
                )}
                {isOverdue &&
                  row.original.book_status === "processing_return" && (
                    <>
                      <DropdownMenuItem
                        className="cursor-pointer"
                        onClick={() =>
                          actions.acceptOverdueReturn(row.original.id)
                        }
                      >
                        <DollarSign className="w-4 h-4 mr-2" /> Potwierdź zwrot
                        i rozliczenie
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
