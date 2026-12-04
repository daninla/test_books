import { useMutation } from "@tanstack/react-query";
import { login, register } from "./api";
import type { LoginInput, RegisterInput } from "./schemas";
import { useAuthStore } from "./store";

export const useLogin = () =>
  useMutation({
    mutationFn: (input: LoginInput) => login(input),
    onSuccess: (session) => useAuthStore.getState().setSession(session),
  });

export const useRegister = () =>
  useMutation({
    mutationFn: (input: RegisterInput) => register(input),
    onSuccess: (session) => useAuthStore.getState().setSession(session),
  });
