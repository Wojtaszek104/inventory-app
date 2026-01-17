import { SortingState } from "@tanstack/react-table";
import { URLSearchParamsInit, NavigateOptions } from "react-router-dom";

export const setSorting = (
  updaterOrValue: SortingState | ((old: SortingState) => SortingState),
  setParams: (
    nextInit?:
      | URLSearchParamsInit
      | ((prev: URLSearchParams) => URLSearchParamsInit),
    navigateOpts?: NavigateOptions
  ) => void
) => {
  const value =
    typeof updaterOrValue === "function" ? updaterOrValue([]) : updaterOrValue;
  setParams((params) => {
    params.set("sort", value[0].id);
    params.set("order", value[0].desc ? "desc" : "asc");
    return params;
  });
};
