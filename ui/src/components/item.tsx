import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  CardFooter,
} from "./ui/card";
import { Link } from "react-router-dom";
import { Fragment } from "react/jsx-runtime";
import { Button } from "./ui/button";
import {
  LoaderCircleIcon,
  PencilIcon,
  TrashIcon,
  BookOpenIcon,
} from "lucide-react";
import { FieldErrors, FieldValues } from "react-hook-form";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "./ui/tooltip";
import { cn } from "@/utils";
import { DotFilledIcon } from "@radix-ui/react-icons";
import { GetItemResponse } from "@ionajda/inventory-api";

export const Item = ({
  item,
  className,
  handleDelete,
  handleBorrow,
  isLoadingDelete,
  isLoadingBorrow,
  errors,
  permissions,
}: {
  item: GetItemResponse;
  className?: string;
  handleDelete: (id: number) => void;
  handleBorrow: (id: number) => void;
  isLoadingDelete: boolean;
  isLoadingBorrow: boolean;
  errors?: FieldErrors<FieldValues>;
  permissions: {
    borrow: boolean;
    edit: boolean;
    delete: boolean;
  };
}) => {
  return (
    <div className="flex gap-4 flex-col max-w-xl">
      <Card className={className}>
        <CardHeader>
          <CardTitle>
            <div className="flex items-center gap-4 mb-4">
              <span>
                {item.name}
                <span className="font-normal ">, {item.author.name}</span>
              </span>
              <div className="ml-auto flex gap-2 items-center">
                {permissions.edit && (
                  <Link to={`/catalog/items/edit?itemId=${item.id}`}>
                    <Button
                      disabled={
                        isLoadingDelete || isLoadingBorrow || !permissions.edit
                      }
                      className="h-8 w-8"
                      variant="outline"
                      size="icon"
                    >
                      <PencilIcon className="w-4 h-4" />
                    </Button>
                  </Link>
                )}
                {permissions.delete && (
                  <Button
                    disabled={isLoadingDelete || isLoadingBorrow}
                    className="h-8 w-8"
                    variant="outline"
                    size="icon"
                    onClick={() => handleDelete(item.id)}
                  >
                    {isLoadingDelete ? (
                      <LoaderCircleIcon className="w-4 h-4 animate-spin" />
                    ) : (
                      <TrashIcon className="w-4 h-4" />
                    )}
                  </Button>
                )}
                <TooltipProvider>
                  <Tooltip delayDuration={200}>
                    <TooltipTrigger className="cursor-default">
                      <Button
                        disabled={
                          isLoadingBorrow ||
                          isLoadingDelete ||
                          !permissions.borrow ||
                          !!item.is_borrowed ||
                          item.quantity === 0
                        }
                        className={cn(
                          "h-8",
                          item.is_borrowed && "border-brand"
                        )}
                        variant="outline"
                        onClick={() => handleBorrow(item.id)}
                      >
                        <span
                          className={cn(
                            "flex gap-2 items-center",
                            item.is_borrowed && "text-brand"
                          )}
                        >
                          {item.is_borrowed ? "Wypożyczona" : "Wypożycz"}
                          {isLoadingBorrow ? (
                            <LoaderCircleIcon className="w-4 h-4 animate-spin" />
                          ) : (
                            <BookOpenIcon className="w-4 h-4" />
                          )}
                        </span>
                      </Button>
                    </TooltipTrigger>
                    {!permissions.borrow && (
                      <TooltipContent>
                        Zaloguj się, aby wypożyczyć książkę
                      </TooltipContent>
                    )}
                  </Tooltip>
                </TooltipProvider>
              </div>
            </div>
          </CardTitle>
          <CardDescription>
            {item.categories.map((cat, idx) => {
              return (
                <Fragment key={cat.id}>
                  <Link
                    to={`/catalog/categories?categoryId=${cat.id}`}
                    key={cat.id}
                  >
                    {cat.name}
                  </Link>
                  {idx < item.categories.length - 1 ? ", " : ""}
                </Fragment>
              );
            })}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <p>{item.description}</p>
        </CardContent>
        <CardFooter>
          <div className="text-sm flex items-center">
            <span>Egzemplarze do wypożyczenia: {item.quantity}</span>
            {item.quantity >= 3 ? (
              <DotFilledIcon className="-ml-1 w-8 h-8 text-green-700" />
            ) : item.quantity === 0 ? (
              <DotFilledIcon className="-ml-1 w-8 h-8 text-red-700" />
            ) : (
              <DotFilledIcon className="-ml-1 w-8 h-8 text-yellow-700" />
            )}
          </div>
        </CardFooter>
      </Card>
      {errors?.root && (
        <span className="pt-4 text-destructive border-destructive">
          {errors.root.message}
        </span>
      )}
    </div>
  );
};
