import * as React from "react";
import {
  ArrowDown,
  Check,
  ChevronsUpDown,
  LoaderCircle,
  LoaderCircleIcon,
} from "lucide-react";

import { Button } from "@/components/ui/button";

import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";

import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";

import { cn } from "@/utils";

type ComboboxSearchProps = {
  options: { value: string; label: string }[];
  value: string;
  searchValue?: string;
  onChange: (value: string) => void;
  selectLabel: string;
  itemLabel: string;
  isLoading: boolean;
  isFetchingNextPage: boolean;
  loadNextPage: () => void;
  hasMore: boolean;
  onInput?: (value: string) => void;
};

export function ComboboxSearchInfinite(props: ComboboxSearchProps) {
  const [open, setOpen] = React.useState(false);

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          role="combobox"
          aria-expanded={open}
          className="min-w-[200px] text-sm leading-[normal] flex-1 justify-between h-8"
        >
          {props.value ? (
            props.options.find((opt) => opt.value === props.value)?.label
          ) : (
            <span className="text-muted-foreground">
              Wybierz {props.selectLabel}...
            </span>
          )}
          {props.isLoading ? (
            <LoaderCircle className="ml-auto animate-spin w-4 h-4" />
          ) : props.options.length ? (
            <ChevronsUpDown className="ml-auto h-4 w-4 shrink-0 opacity-50" />
          ) : null}
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-[200px] p-0" align="start">
        <Command>
          <CommandInput
            value={props.searchValue}
            onInput={(e) => props.onInput?.(e.currentTarget.value)}
            placeholder={`Szukaj ${props.itemLabel}...`}
          />
          <CommandEmpty>Nie znaleziono {props.itemLabel}.</CommandEmpty>
          <CommandGroup>
            <CommandList>
              {props.options.map((option) => (
                <CommandItem
                  key={option.value}
                  value={option.label}
                  onSelect={() => {
                    props.onChange(
                      option.value === props.value ? "" : option.value
                    );
                    setOpen(false);
                  }}
                >
                  <Check
                    className={cn(
                      "mr-2 h-4 w-4",
                      props.value === option.value ? "opacity-100" : "opacity-0"
                    )}
                  />
                  {option.label}
                </CommandItem>
              ))}
              {!props.isLoading &&
                !props.isFetchingNextPage &&
                props.hasMore && (
                  <CommandItem
                    key="load-more"
                    value="load-more"
                    onSelect={() => props.loadNextPage()}
                  >
                    <ArrowDown className="mr-2 h-4 w-4" />
                    Załaduj więcej...
                  </CommandItem>
                )}
              {props.isFetchingNextPage && (
                <CommandItem key="load-more" value="load-more" disabled>
                  <LoaderCircleIcon className="mr-2 w-4 h-4 animate-spin" />
                  Załaduj więcej...
                </CommandItem>
              )}
            </CommandList>
          </CommandGroup>
        </Command>
      </PopoverContent>
    </Popover>
  );
}
