import * as React from "react";
import { Check, ChevronsUpDown, LoaderCircle } from "lucide-react";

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
  onChange: (value: string) => void;
  selectLabel: string;
  itemLabel: string;
  isLoading: boolean;
};

export function ComboboxSearch(props: ComboboxSearchProps) {
  const [open, setOpen] = React.useState(false);

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          role="combobox"
          aria-expanded={open}
          className="min-w-[200px] flex-1 justify-between h-8"
        >
          {props.value ? (
            props.options.find((opt) => opt.value === props.value)?.label
          ) : (
            <span className="text-muted-foreground">
              Wybierz {props.selectLabel}...
            </span>
          )}

          {props.options.length ? (
            <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
          ) : props.isLoading ? (
            <LoaderCircle className="ml-auto animate-spin w-4 h-4" />
          ) : null}
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-[200px] p-0">
        <Command>
          <CommandInput placeholder={`Szukaj ${props.itemLabel}...`} />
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
            </CommandList>
          </CommandGroup>
        </Command>
      </PopoverContent>
    </Popover>
  );
}
