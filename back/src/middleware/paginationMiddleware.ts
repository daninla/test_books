import type { RequestHandler } from "express";
import { paginationSchema } from "../utils/schemas/paginationSchema.js";

export const paginationMiddleware: RequestHandler = (
  request,
  _response,
  next,
) => {
  const result = paginationSchema.safeParse(request.query);

  if (!result.success) {
    return next(result.error);
  }

  request.pagination = {
    page: result.data.page,
    limit: result.data.limit,
  };

  return next();
};
