import type { RequestHandler } from "express";
import {
  createUser as createUserRecord,
  deleteUser as deleteUserRecord,
  getUserById as findUserById,
  listUsers as findUsers,
  updateUser as updateUserRecord,
} from "../services/userService.js";
import { asyncHandler } from "../utils/asyncHandler.js";

export const listUsers: RequestHandler = asyncHandler(async (request, response) => {
  const { page, limit } = request.pagination!;
  response.status(200).json(await findUsers(page, limit));
});

export const getUser: RequestHandler = asyncHandler(async (request, response) => {
  response.status(200).json(await findUserById(Number(request.params.id)));
});

export const createUser: RequestHandler = asyncHandler(async (request, response) => {
  const user = await createUserRecord(request.body);
  response.status(201).json(user);
});

export const updateUser: RequestHandler = asyncHandler(async (request, response) => {
  const user = await updateUserRecord(Number(request.params.id), request.body);
  response.status(200).json(user);
});

export const deleteUser: RequestHandler = asyncHandler(async (request, response) => {
  await deleteUserRecord(Number(request.params.id));
  response.status(204).end();
});
