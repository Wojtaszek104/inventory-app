import { GetItemsResponse } from "@ionajda/inventory-api";
import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
  CardFooter,
} from "./ui/card";
import { DotFilledIcon } from "@radix-ui/react-icons";

export const ItemInCategory = ({
  item,
  className,
}: {
  item: GetItemsResponse["data"][0];
  className?: string;
}) => {
  return (
    <Card className={className}>
      <CardHeader>
        <CardTitle>{item.name}</CardTitle>
      </CardHeader>
      <CardContent className="flex-1">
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
  );
};
