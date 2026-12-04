import api from "@/shared/api/axios";
import type { AuthSession } from "./types";
import type { LoginInput, RegisterInput } from "./schemas";

export const login = async (input: LoginInput): Promise<AuthSession> => {
  const { data } = await api.post<AuthSession>("/login", input);
  return data;
};

export const register = async (input: RegisterInput): Promise<AuthSession> => {
  const { data } = await api.post<AuthSession>("/register", input);
  return data;
};
