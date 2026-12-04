import type { RequestHandler } from "express";
import { requestPasswordReset, login as loginUser, register as registerUser, resetPassword as changePassword } from "../services/authService.js";
import { asyncHandler } from "../utils/asyncHandler.js";

export const register: RequestHandler = asyncHandler(async (request, response) => {
  const session = await registerUser(request.body);
  response.status(201).json(session);
});

export const login: RequestHandler = asyncHandler(async (request, response) => {
  const session = await loginUser(request.body);
  response.status(200).json(session);
});

export const forgotPassword: RequestHandler = asyncHandler(async (request, response) => {
  await requestPasswordReset(request.body);
  response.status(202).json({ message: "Якщо обліковий запис із цією адресою існує, ми надіслали інструкції для відновлення пароля." });
});

export const resetPassword: RequestHandler = asyncHandler(async (request, response) => {
  await changePassword(request.body);
  response.status(200).json({ message: "Пароль успішно змінено." });
});
