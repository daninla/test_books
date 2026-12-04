import api from "@/shared/api/axios";
import { adminUserSchema, paginatedAdminUsersSchema } from "./schemas";
import type { CreateAdminUserInput, UpdateAdminUserInput } from "./schemas";

export const getUsers = async (params: { page: number; limit: number }) => {
  const { data } = await api.get("/users", { params });
  return paginatedAdminUsersSchema.parse(data);
};

export const createUser = async (input: CreateAdminUserInput) => {
  const { data } = await api.post("/users", input);
  return adminUserSchema.parse(data);
};

export const updateUser = async (input: UpdateAdminUserInput & { id: number }) => {
  const { id, ...changes } = input;
  const { data } = await api.patch(`/users/${id}`, changes);
  return adminUserSchema.parse(data);
};

export const deleteUser = async (id: number) => {
  await api.delete(`/users/${id}`);
};

export const deleteAnyBook = async (id: number) => {
  await api.delete(`/books/${id}`);
};
