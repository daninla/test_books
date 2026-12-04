import api from "@/shared/api/axios";
import { profileSchema } from "./schemas";
import type { UpdateProfileInput } from "./schemas";

export const getProfile = async () => {
  const { data } = await api.get("/profile");
  return profileSchema.parse(data);
};

export const updateProfile = async (input: UpdateProfileInput) => {
  const { data } = await api.patch("/profile", input);
  return profileSchema.parse(data);
};
