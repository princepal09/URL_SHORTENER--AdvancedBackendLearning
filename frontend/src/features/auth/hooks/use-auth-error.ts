"use client";

import { useCallback } from "react";
import { useRouter } from "next/navigation";
import axios from "axios";
import { useAuthStore } from "../auth.store";

// Return true when an expired session was handled; callers show other errors.
export function useAuthError() {
  const router = useRouter();
  const clearSession = useAuthStore((state) => state.clearSession);

  return useCallback(
    (error: unknown) => {
      if (!axios.isAxiosError(error) || error.response?.status !== 401)
        return false;

      clearSession();
      router.replace("/login?next=/dashboard");
      return true;
    },
    [clearSession, router],
  );
}
