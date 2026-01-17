import React from "react";
import { Input } from "./ui/input";
import { cn } from "@/utils";
import { usePagination } from "@/hooks/use-pagination";

interface SearchBoxProps {
  onSearch: (search: string) => void;
  setSearch: (search: string) => void;
  search: string;
  className?: string;
}

export const SearchBox: React.FC<SearchBoxProps> = ({
  onSearch,
  search,
  setSearch,
  className,
}) => {
  const { resetPagination } = usePagination();
  return (
    <div className={cn("min-w-52 flex-1", className)}>
      <div className="flex">
        <Input
          type="text"
          className="w-full"
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            resetPagination();
            onSearch(e.target.value);
          }}
          placeholder="Szukaj książki po nazwie..."
        />
      </div>
    </div>
  );
};
