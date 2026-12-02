"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { authErrorMessage, logout } from "../auth.api";
import { useAuthStore } from "../auth.store";

export function useLogout() {
  const router = useRouter();
  const clearSession = useAuthStore((state) => state.clearSession);
  const [confirmationOpen, setConfirmationOpen] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [error, setError] = useState("");
  const pending = useRef(false);

  function requestLogout() {
    setError("");
    setConfirmationOpen(true);
  }

  async function confirmLogout() {
    if (pending.current) return;
    pending.current = true;
    setError("");
    setIsLoggingOut(true);

    try {
      await logout();
      clearSession();
      setConfirmationOpen(false);
      toast.success("You’ve been logged out.");
      router.replace("/login");
      router.refresh();
    } catch (error) {
      const message = authErrorMessage(error);
      setError(message);
      toast.error(message);
      setIsLoggingOut(false);
      pending.current = false;
    }
  }

  return {
    confirmationOpen,
    setConfirmationOpen,
    isLoggingOut,
    error,
    requestLogout,
    confirmLogout,
  };
}
