"use client";

import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import type { AuthUser, LoginRequest } from "@/types/auth";
import { authService } from "@/services/auth.service";

interface AuthStore {
  user: AuthUser | null;
  isAuthenticated: boolean;
  isHydrated: boolean;
  setHydrated: (value: boolean) => void;
  login: (request: LoginRequest) => Promise<void>;
  logout: () => void;
}

export const useAuthStore = create<AuthStore>()(
  persist(
    (set) => ({
      user: null,
      isAuthenticated: false,
      isHydrated: false,
      setHydrated: (value) => set({ isHydrated: value }),
      login: async (request) => {
        const response = await authService.login(request);

        try {
          const profile = await authService.me(response.token);
          set({
            user: {
              ...response,
              ...profile,
              token: response.token
            },
            isAuthenticated: true
          });
        } catch {
          set({ user: response, isAuthenticated: true });
        }
      },
      logout: () => set({ user: null, isAuthenticated: false })
    }),
    {
      name: "core-medical-operational-auth",
      storage: createJSONStorage(() => localStorage),
      onRehydrateStorage: () => (state) => state?.setHydrated(true)
    }
  )
);
