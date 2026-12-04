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

export const requestPasswordReset = async (email: string) => {
  const { data } = await api.post<{ message: string }>("/forgot-password", { email });
  return data;
};

export const resetPassword = async (input: { token: string; password: string }) => {
  const { data } = await api.post<{ message: string }>("/reset-password", input);
  return data;
};
