import { authorService } from "@/sync/author-service";
import { useInfiniteQuery } from "@tanstack/react-query";
import { useState } from "react";

export const useAuthorSearch = () => {
  const [query, setQuery] = useState("");

  const foundAuthors = useInfiniteQuery({
    queryKey: ["searchAuthors", query],
    initialPageParam: 1,
    getNextPageParam: (lastPage: { nextCursor: number | null }) => {
      return lastPage.nextCursor;
    },
    queryFn: async ({ pageParam }) => {
      return authorService.findAuthors(query, pageParam);
    },
  });

  return {
    foundAuthors,
    setAuthorSearch: setQuery,
    authorSearch: query,
  };
};
