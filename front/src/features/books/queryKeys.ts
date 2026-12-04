import type { BookListParams } from "./types";

export const bookQueryKeys = {
  all: ["books"] as const,
  lists: () => [...bookQueryKeys.all, "list"] as const,
  list: (params: BookListParams) => [...bookQueryKeys.lists(), params] as const,
  details: () => [...bookQueryKeys.all, "detail"] as const,
  detail: (id: number) => [...bookQueryKeys.details(), id] as const,
  myLists: () => [...bookQueryKeys.all, "mine"] as const,
  myList: (params: Pick<BookListParams, "page" | "limit">) =>
    [...bookQueryKeys.myLists(), params] as const,
};
