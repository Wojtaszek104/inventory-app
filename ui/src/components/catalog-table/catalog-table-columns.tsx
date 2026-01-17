import { ColumnDef, createColumnHelper } from "@tanstack/react-table";
import clsx from "clsx";
import {
  FilterIcon,
  ArrowUpDown,
  MoreHorizontal,
  EyeIcon,
  TrashIcon,
  BookOpenIcon,
} from "lucide-react";
import { Link } from "react-router-dom";
import { Fragment } from "react/jsx-runtime";
import { Button } from "../ui/button";
import React from "react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "../ui/dropdown-menu";
import { DotFilledIcon } from "@radix-ui/react-icons";
import { GetItemResponse } from "@ionajda/inventory-api";

const columnHelper = createColumnHelper<GetItemResponse>();

type ColumnOptions = {
  onClickDeleteItem: (id: number) => void;
  onClickBorrowItem: (id: number) => void;
  isNameFilterVisible: boolean;
  setIsNameFilterVisible: React.Dispatch<React.SetStateAction<boolean>>;
  permissions: {
    borrow: boolean;
    edit: boolean;
    delete: boolean;
  };
};

// @ts-ignore - due to using columnHelper in one place.
export const columns: (
  options: ColumnOptions
) => ColumnDef<GetItemResponse>[] = ({
  isNameFilterVisible,
  setIsNameFilterVisible,
  onClickDeleteItem,
  onClickBorrowItem,
  permissions,
}) => {
  return [
    columnHelper.accessor("name", {
      header({ column, table }) {
        return (
          <div className="flex items-center">
            Nazwa{" "}
            <Button
              variant="ghost"
              size="icon"
              onClick={() =>
                column.toggleSorting(column.getIsSorted() === "asc")
              }
              className="ml-2"
            >
              <ArrowUpDown className="h-4 w-4" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => {
                setIsNameFilterVisible((prev) => !prev);
              }}
            >
              <FilterIcon
                className={clsx(
                  "w-4 h4",
                  isNameFilterVisible ||
                    !!table.getColumn("name")?.getFilterValue()
                    ? "fill-foreground"
                    : ""
                )}
              />
            </Button>
          </div>
        );
      },
      cell({ row }) {
        return (
          <Link to={`/catalog/items?itemId=${row.original.id}`}>
            {row.original.name}
          </Link>
        );
      },
    }),
    {
      accessorKey: "author",
      header: () => {
        return <div className="flex items-center">Autor</div>;
      },
      cell: ({ row }) => {
        return <span>{row.original.author.name}</span>;
      },
    },
    {
      accessorKey: "category",
      header: () => {
        return <div className="flex items-center">Kategorie</div>;
      },
      accessorFn: (item) => item.categories,
      cell: ({ row }) => {
        return row.original.categories.map((category, idx) => {
          return (
            <Fragment key={row.original.id + category.id}>
              <Link
                className={clsx(idx === 0 && "ml-0")}
                to={`/catalog/categories?categoryId=${category.id}`}
              >
                {category.name}
              </Link>
              {idx < row.original.categories.length - 1 ? ", " : ""}
            </Fragment>
          );
        });
      },
    },
    {
      accesorKey: "quantity",
      header: ({ column }) => {
        return (
          <div className="flex justify-center items-center">
            Dostępność{" "}
            <Button
              variant="ghost"
              size="icon"
              onClick={() =>
                column.toggleSorting(column.getIsSorted() === "asc")
              }
              className="ml-2"
            >
              <ArrowUpDown className="h-4 w-4" />
            </Button>
          </div>
        );
      },
      id: "quantity",
      cell: ({ row }) => {
        return (
          <div className="flex items-center -ml-9">
            {row.original.is_borrowed ? (
              <BookOpenIcon className="mx-auto w-4 h-4 text-brand" />
            ) : row.original.quantity >= 3 ? (
              <DotFilledIcon className="mx-auto w-8 h-8 text-green-700" />
            ) : row.original.quantity === 0 ? (
              <DotFilledIcon className="mx-auto w-8 h-8 text-red-700" />
            ) : (
              <DotFilledIcon className="mx-auto w-8 h-8 text-yellow-700" />
            )}
          </div>
        );
      },
    },
    {
      id: "actions",
      cell: ({ row }) => {
        const item = row.original;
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
                <Link to={`/catalog/items?itemId=${item.id}`}>
                  <DropdownMenuItem className="cursor-pointer">
                    <EyeIcon className="w-4 h-4 mr-2" /> Zobacz książkę
                  </DropdownMenuItem>
                </Link>
                {row.original.is_borrowed || !permissions.borrow ? null : (
                  <DropdownMenuItem
                    className="cursor-pointer"
                    onClick={() => onClickBorrowItem(item.id)}
                    disabled={item.quantity === 0 || !!item.is_borrowed}
                  >
                    <BookOpenIcon className="w-4 h-4 mr-2" /> Wypożycz książkę
                  </DropdownMenuItem>
                )}
                {permissions.delete ? (
                  <DropdownMenuItem
                    className="cursor-pointer"
                    onClick={() => onClickDeleteItem(item.id)}
                  >
                    <TrashIcon className="w-4 h-4 mr-2" /> Usuń książkę
                  </DropdownMenuItem>
                ) : null}
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        );
      },
      header: () => {
        return <span className="sr-only w-4">Akcje</span>;
      },
    },
  ];
};
