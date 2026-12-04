import type { RequestHandler } from "express";
import type { ZodType } from "zod";

export type RequestPart = "body" | "params" | "query";

export const validate = (
  schema: ZodType,
  part: RequestPart = "body",
): RequestHandler =>
  (request, _response, next) => {
    const result = schema.safeParse(request[part]);

    if (!result.success) {
      return next(result.error);
    }

    if (part === "body") {
      request.body = result.data;
    } else if (part === "params") {
      request.params = result.data as typeof request.params;
    } else {
      Object.defineProperty(request, "query", {
        configurable: true,
        enumerable: true,
        writable: true,
        value: result.data,
      });
    }

    return next();
  };
