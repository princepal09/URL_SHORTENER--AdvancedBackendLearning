import { create } from "zustand";
import type { AuthSession, AuthUser } from "./auth.types";

interface AuthState {
  session: AuthSession | null;
  user: AuthUser | null;
  setUser: (user: AuthUser) => void;
  setSession: (session: AuthSession) => void;
  clearSession: () => void;
}

// Access tokens stay in memory; passwords are never persisted.
export const useAuthStore = create<AuthState>((set) => ({
  session: null,
  user: null,
  setUser: (user) =>
    set((state) => ({
      user,
      session: state.session ? { ...state.session, user } : null,
    })),
  setSession: (session) => set({ session, user: session.user }),
  clearSession: () => set({ session: null, user: null }),
}));
