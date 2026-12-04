import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  createExchangeRequest,
  getExchangeRequests,
  updateExchangeRequestStatus,
  type ExchangeRequestDirection,
  type ExchangeRequestListParams,
} from "./api";
import { exchangeQueryKeys } from "./queryKeys";

export const useExchangeRequests = (
  direction: ExchangeRequestDirection,
  params: ExchangeRequestListParams,
) =>
  useQuery({
    queryKey: exchangeQueryKeys.list(direction, params),
    queryFn: () => getExchangeRequests(direction, params),
    placeholderData: keepPreviousData,
  });

export const useCreateExchangeRequest = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: createExchangeRequest,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: exchangeQueryKeys.all }),
  });
};

export const useUpdateExchangeRequest = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: updateExchangeRequestStatus,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: exchangeQueryKeys.all }),
  });
};
