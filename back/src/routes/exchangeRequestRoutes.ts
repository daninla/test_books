import { Router } from "express";
import {
  createExchangeRequest,
  listReceivedExchangeRequests,
  listSentExchangeRequests,
  updateExchangeRequestStatus,
} from "../controller/exchangeRequestController.js";
import authMiddleware from "../middleware/authMiddleware.js";
import { paginationMiddleware } from "../middleware/paginationMiddleware.js";
import { validate } from "../middleware/validateMiddleware.js";
import {
  createExchangeRequestSchema,
  exchangeRequestIdParamsSchema,
  updateExchangeRequestStatusSchema,
} from "../utils/schemas/exchangeRequestSchema.js";

const exchangeRequestRouter = Router();

exchangeRequestRouter.use(authMiddleware);

exchangeRequestRouter.post(
  "/",
  validate(createExchangeRequestSchema),
  createExchangeRequest,
);
exchangeRequestRouter.get("/sent", paginationMiddleware, listSentExchangeRequests);
exchangeRequestRouter.get(
  "/received",
  paginationMiddleware,
  listReceivedExchangeRequests,
);
exchangeRequestRouter.patch(
  "/:id/status",
  validate(exchangeRequestIdParamsSchema, "params"),
  validate(updateExchangeRequestStatusSchema),
  updateExchangeRequestStatus,
);

export default exchangeRequestRouter;
