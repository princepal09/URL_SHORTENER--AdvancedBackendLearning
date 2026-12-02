import axios from "axios";
import { api } from "@/lib/axios";
import type { LoginInput, RegisterInput } from "./auth.schema";
import type { AuthResponse } from "./auth.types";

export async function login(data: LoginInput) {
  const response = await api.post<AuthResponse>("/auth/login", data, {
    timeout: 20000,
  });
  return response.data.data;
}

export async function register(data: RegisterInput) {
  const response = await api.post<AuthResponse>("/auth/register", data, {
    timeout: 20000,
  });
  return response.data.data;
}

export async function logout() {
  await api.post("/auth/logout", undefined, { timeout: 20000 });
}

export function authErrorMessage(error: unknown) {
  if (axios.isAxiosError<{ message?: string }>(error)) {
    if (!error.response)
      return "We couldn't reach the server. Please try again shortly.";
    return (
      error.response.data?.message || "Something went wrong. Please try again."
    );
  }
  return "Something went wrong. Please try again.";
}
