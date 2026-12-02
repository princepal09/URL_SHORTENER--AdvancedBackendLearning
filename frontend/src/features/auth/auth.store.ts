import { create } from "zustand";
import type { AuthSession } from "./auth.types";

interface AuthState {
  session: AuthSession | null;
  setSession: (session: AuthSession) => void;
}

// Access tokens stay in memory; passwords are never persisted.
export const useAuthStore = create<AuthState>((set) => ({
  session: null,
  setSession: (session) => set({ session }),
}));
