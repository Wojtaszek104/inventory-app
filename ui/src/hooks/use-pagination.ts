import { OnChangeFn, PaginationState } from "@tanstack/react-table";
import { useSearchParams } from "react-router-dom";

export const usePagination = () => {
  const [params, setParams] = useSearchParams();

  const pageIndex = Number(params.get("pageIndex")) || 0;
  const pageSize = Number(params.get("pageSize")) || 10;

  const setPagination: OnChangeFn<PaginationState> = (
    pagination: PaginationState | ((old: PaginationState) => PaginationState)
  ) => {
    pagination =
      typeof pagination === "function"
        ? pagination({
            pageIndex,
            pageSize,
          })
        : pagination;
    if (
      pagination.pageIndex === pageIndex &&
      pagination.pageSize === pageSize
    ) {
      return;
    }
    setParams((params) => {
      params.set("pageIndex", pagination.pageIndex.toString());
      params.set("pageSize", pagination.pageSize.toString());
      return params;
    });
  };

  const resetPagination = () => {
    setParams((params) => {
      params.set("pageIndex", "0");
      params.set("pageSize", pageSize.toString());
      return params;
    });
  };

  return {
    pagination: {
      pageIndex,
      pageSize,
    },
    setPagination,
    resetPagination,
  };
};
