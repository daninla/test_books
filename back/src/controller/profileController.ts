import type { RequestHandler } from "express";
import { getProfile as findProfile, updateProfile as saveProfile } from "../services/profileService.js";
import { asyncHandler } from "../utils/asyncHandler.js";

export const getProfile: RequestHandler = asyncHandler(async (request, response) => {
  response.status(200).json(await findProfile(request.user!.id));
});

export const updateProfile: RequestHandler = asyncHandler(async (request, response) => {
  response.status(200).json(await saveProfile(request.user!.id, request.body));
});
