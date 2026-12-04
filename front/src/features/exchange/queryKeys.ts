import type { ExchangeRequestDirection, ExchangeRequestListParams } from "./api";

export const exchangeQueryKeys = {
  all: ["exchange-requests"] as const,
  lists: () => [...exchangeQueryKeys.all, "list"] as const,
  list: (direction: ExchangeRequestDirection, params: ExchangeRequestListParams) =>
    [...exchangeQueryKeys.lists(), direction, params] as const,
};
