import axios, { AxiosError } from "axios";
import { toast } from "sonner";

export const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL ?? "https://localhost:7088",
  headers: { "Content-Type": "application/json" },
  timeout: 20000
});

api.interceptors.request.use((config) => {
  if (typeof window !== "undefined") {
    const persisted = localStorage.getItem("core-medical-operational-auth");
    if (persisted) {
      try {
        const parsed = JSON.parse(persisted);
        const token = parsed?.state?.user?.token;
        if (token) config.headers.Authorization = `Bearer ${token}`;
      } catch {
        localStorage.removeItem("core-medical-operational-auth");
      }
    }
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error: AxiosError<{ message?: string }>) => {
    const message = error.response?.data?.message ?? error.message ?? "Unexpected API error";
    if (typeof window !== "undefined" && error.response?.status !== 404) {
      toast.error(message);
    }
    return Promise.reject(error);
  }
);

export function getApiErrorMessage(error: unknown) {
  if (axios.isAxiosError(error)) return error.response?.data?.message ?? error.message;
  if (error instanceof Error) return error.message;
  return "Unexpected error";
}
