import type { ErrorRequestHandler, RequestHandler } from "express";
import createHttpError from "http-errors";
import { MulterError } from "multer";
import {
  ForeignKeyConstraintError,
  UniqueConstraintError,
  ValidationError,
} from "sequelize";
import { ZodError } from "zod";

const errorHandler: ErrorRequestHandler = (
  error: unknown,
  _request,
  response,
  _next,
) => {
  if (createHttpError.isHttpError(error)) {
    response.status(error.statusCode).json({
      message: error.expose ? error.message : "Internal server error",
    });
    return;
  }

  if (error instanceof ZodError) {
    response.status(400).json({
      message: "Validation failed",
      errors: error.issues.map((issue) => ({
        field: issue.path.join("."),
        message: issue.message,
      })),
    });
    return;
  }

  if (error instanceof UniqueConstraintError) {
    response.status(409).json({
      message: "A record with this value already exists",
      errors: error.errors.map(({ path, message }) => ({ path, message })),
    });
    return;
  }

  if (error instanceof ValidationError) {
    response.status(400).json({
      message: "Validation failed",
      errors: error.errors.map(({ path, message }) => ({ path, message })),
    });
    return;
  }

  if (error instanceof ForeignKeyConstraintError) {
    response.status(409).json({
      message: "The requested change conflicts with related records",
    });
    return;
  }

  if (error instanceof MulterError) {
    const statusCode = error.code === "LIMIT_FILE_SIZE" ? 413 : 400;
    response.status(statusCode).json({ message: error.message });
    return;
  }

  if (
    error instanceof SyntaxError &&
    "status" in error &&
    error.status === 400 &&
    "body" in error
  ) {
    response.status(400).json({ message: "Malformed JSON request body" });
    return;
  }

  console.error("Unhandled request error:", error);
  response.status(500).json({ message: "Internal server error" });
};

export const notFoundHandler: RequestHandler = (request, _response, next) =>
  next(
    createHttpError(
      404,
      `Route not found: ${request.method} ${request.originalUrl}`,
    ),
  );

export default errorHandler;
