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
  cachedOptions: { value: string; label: string }[];
  value: string[];
  onChange: (value: string[]) => void;
  selectLabel: string;
  itemLabel: string;
  isLoading: boolean;
  isFetchingNextPage: boolean;
  loadNextPage: () => void;
  hasMore: boolean;
  onInput: (value: string) => void;
};

// TODO: Cleanup code related to cache

export function ComboboxSearchInfiniteMulti(props: ComboboxSearchProps) {
  const [open, setOpen] = React.useState(false);

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          role="combobox"
          aria-expanded={open}
          className="w-full h-full text-pretty text-left min-h-8"
        >
          {props.value.length ? (
            <span className="mr-auto">
              {props.value
                .map(
                  (v) =>
                    [...props.cachedOptions, ...props.options].find(
                      (opt) => opt.value === v
                    )?.label
                )
                .join(", ")}
            </span>
          ) : (
            <span className="mr-auto text-muted-foreground">
              Wybierz {props.selectLabel}...
            </span>
          )}
          {props.isLoading && !open ? (
            <LoaderCircle className="ml-2 animate-spin w-4 h-4" />
          ) : props.options.length || props.cachedOptions.length ? (
            <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
          ) : null}
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-[300px] p-0" align="start">
        <Command>
          <CommandInput
            onInput={(e) => props.onInput(e.currentTarget.value)}
            placeholder={`Szukaj ${props.itemLabel}...`}
          />
          <CommandEmpty>
            {props.isLoading ? (
              <LoaderCircleIcon className="mx-auto w-5 h-5 animate-spin" />
            ) : (
              <>Nie znaleziono {props.itemLabel}.</>
            )}
          </CommandEmpty>
          <CommandGroup>
            <CommandList>
              {[
                ...props.options,
                ...props.value
                  .map((v) => {
                    return (
                      props.cachedOptions.find((opt) => opt.value === v) || {
                        value: v,
                        label: v,
                      }
                    );
                  })
                  .filter(
                    (v) => !props.options.find((opt) => opt.value === v.value)
                  )
                  .sort((a, b) => a.label.localeCompare(b.label)),
              ].map((option) => (
                <CommandItem
                  key={option.value}
                  value={option.label}
                  onSelect={() => {
                    props.onChange(
                      props.value.includes(option.value)
                        ? props.value.filter((v) => v !== option.value)
                        : [...props.value, option.value]
                    );
                  }}
                >
                  <Check
                    className={cn(
                      "mr-2 h-4 w-4",
                      props.value.includes(option.value)
                        ? "opacity-100"
                        : "opacity-0"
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
