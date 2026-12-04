import api from "@/shared/api/axios";
import {
  createdExchangeRequestSchema,
  paginatedExchangeRequestsSchema,
  type ExchangeRequestStatus,
} from "./schemas";

export type ExchangeRequestListParams = { page: number; limit: number };
export type ExchangeRequestDirection = "sent" | "received";

export const getExchangeRequests = async (
  direction: ExchangeRequestDirection,
  params: ExchangeRequestListParams,
) => {
  const { data } = await api.get(`/exchange-requests/${direction}`, { params });
  return paginatedExchangeRequestsSchema.parse(data);
};

export const createExchangeRequest = async (input: {
  requestedBookId: number;
  offeredBookIds: number[];
}) => {
  const { data } = await api.post("/exchange-requests", input);
  return createdExchangeRequestSchema.parse(data);
};

export const updateExchangeRequestStatus = async (input: {
  id: number;
  status: Extract<ExchangeRequestStatus, "accepted" | "rejected" | "cancelled">;
}) => {
  const { id, status } = input;
  const { data } = await api.patch(`/exchange-requests/${id}/status`, { status });
  return data;
};
