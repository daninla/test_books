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
      message: error.expose ? error.message : "Внутрішня помилка сервера",
    });
    return;
  }

  if (error instanceof ZodError) {
    response.status(400).json({
      message: "Помилка перевірки даних",
      errors: error.issues.map((issue) => ({
        field: issue.path.join("."),
        message: issue.message,
      })),
    });
    return;
  }

  if (error instanceof UniqueConstraintError) {
    response.status(409).json({
      message: "Запис із таким значенням уже існує",
      errors: error.errors.map(({ path, message }) => ({ path, message })),
    });
    return;
  }

  if (error instanceof ValidationError) {
    response.status(400).json({
      message: "Помилка перевірки даних",
      errors: error.errors.map(({ path, message }) => ({ path, message })),
    });
    return;
  }

  if (error instanceof ForeignKeyConstraintError) {
    response.status(409).json({
      message: "Зміна конфліктує з пов’язаними записами",
    });
    return;
  }

  if (error instanceof MulterError) {
    const statusCode = error.code === "LIMIT_FILE_SIZE" ? 413 : 400;
    response.status(statusCode).json({
      message:
        error.code === "LIMIT_FILE_SIZE"
          ? "Файл перевищує дозволений розмір"
          : "Не вдалося обробити завантажений файл",
    });
    return;
  }

  if (
    error instanceof SyntaxError &&
    "status" in error &&
    error.status === 400 &&
    "body" in error
  ) {
    response.status(400).json({ message: "Тіло запиту містить некоректний JSON" });
    return;
  }

  console.error("Необроблена помилка запиту:", error);
  response.status(500).json({ message: "Внутрішня помилка сервера" });
};

export const notFoundHandler: RequestHandler = (request, _response, next) =>
  next(
    createHttpError(
      404,
      `Маршрут не знайдено: ${request.method} ${request.originalUrl}`,
    ),
  );

export default errorHandler;
