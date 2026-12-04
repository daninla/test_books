import type { RequestHandler } from "express";
import { login as loginUser, register as registerUser } from "../services/authService.js";
import { asyncHandler } from "../utils/asyncHandler.js";

export const register: RequestHandler = asyncHandler(async (request, response) => {
  const session = await registerUser(request.body);
  response.status(201).json(session);
});

export const login: RequestHandler = asyncHandler(async (request, response) => {
  const session = await loginUser(request.body);
  response.status(200).json(session);
});
