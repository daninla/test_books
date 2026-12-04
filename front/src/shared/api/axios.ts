import axios from "axios";
import { useAuthStore } from "@/features/auth/store";

type ApiErrorResponse = {
  message?: string;
};

const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000/api",
  headers: {
    Accept: "application/json",
  },
});

api.interceptors.request.use((config) => {
  if (typeof window !== "undefined") {
    const accessToken = useAuthStore.getState().accessToken;

    if (accessToken) {
      config.headers.Authorization = `Bearer ${accessToken}`;
    }
  }

  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error: unknown) => {
    if (axios.isAxiosError<ApiErrorResponse>(error)) {
      const message = error.response?.data?.message;

      if (message) {
        error.message = message;
      }

      const isAuthenticationEndpoint = [
        "/login",
        "/register",
        "/forgot-password",
        "/reset-password",
      ].some((endpoint) => error.config?.url?.endsWith(endpoint));

      if (
        error.response?.status === 401 &&
        !isAuthenticationEndpoint &&
        typeof window !== "undefined" &&
        useAuthStore.getState().accessToken
      ) {
        useAuthStore.getState().clearSession();
        window.location.replace("/login?session=expired");
      }
    }

    return Promise.reject(error);
  },
);

export default api;
