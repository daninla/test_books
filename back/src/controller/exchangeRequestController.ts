import type { RequestHandler } from "express";
import {
  createExchangeRequest as createRequest,
  listExchangeRequests as findRequests,
  updateExchangeRequestStatus as changeRequestStatus,
} from "../services/exchangeRequestService.js";
import type { UpdateExchangeRequestStatusInput } from "../utils/schemas/exchangeRequestSchema.js";
import { asyncHandler } from "../utils/asyncHandler.js";

export const createExchangeRequest: RequestHandler = asyncHandler(
  async (request, response) => {
    const result = await createRequest(request.user!.id, request.body);
    response.status(201).json(result);
  },
);

export const listSentExchangeRequests: RequestHandler = asyncHandler(
  async (request, response) => {
    const { page, limit } = request.pagination!;
    const result = await findRequests(request.user!.id, "sent", page, limit);
    response.status(200).json(result);
  },
);

export const listReceivedExchangeRequests: RequestHandler = asyncHandler(
  async (request, response) => {
    const { page, limit } = request.pagination!;
    const result = await findRequests(request.user!.id, "received", page, limit);
    response.status(200).json(result);
  },
);

export const updateExchangeRequestStatus: RequestHandler = asyncHandler(
  async (request, response) => {
    const result = await changeRequestStatus(
      request.user!.id,
      Number(request.params.id),
      request.body as UpdateExchangeRequestStatusInput,
    );

    response.status(200).json(result);
  },
);
