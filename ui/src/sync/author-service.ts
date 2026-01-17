import { request } from "./request";

export type FindAuthorsResponse = {
  authors: {
    id: number;
    name: string;
  }[];
  nextCursor: number | null;
};

export const findAuthors = async (query: string, page: number) => {
  return request<FindAuthorsResponse>("/api/find-authors", {
    params: {
      query,
      page,
    },
  });
};

export const authorService = {
  findAuthors,
};
