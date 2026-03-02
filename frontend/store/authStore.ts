import { create } from "zustand";
import { persist } from "zustand/middleware";
import { User } from "@/types/user";
import { authApi } from "@/lib/api";

interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
}

interface AuthActions {
  login: (email: string, password: string) => Promise<void>;
  register: (
    username: string,
    email: string,
    password: string
  ) => Promise<void>;
  logout: () => void;
  setUser: (user: User | null) => void;
  setToken: (token: string | null) => void;
  checkAuth: () => Promise<void>;
  clearError: () => void;
}

type AuthStore = AuthState & AuthActions;

export const useAuthStore = create<AuthStore>()(
  persist(
    (set, get) => ({
      // State
      user: null,
      token: null,
      isAuthenticated: false,
      isLoading: true, // Start as loading to wait for hydration
      error: null,

      // Actions
      login: async (email: string, password: string) => {
        set({ isLoading: true, error: null });
        try {
          const response = await authApi.login(email, password);
          set({
            user: response.user,
            token: response.token,
            isAuthenticated: true,
            isLoading: false,
            error: null,
          });
          // Store token in localStorage (persist middleware handles this, but we also do it explicitly)
          if (typeof window !== "undefined") {
            localStorage.setItem("token", response.token);
          }
        } catch (error) {
          const message =
            error instanceof Error ? error.message : "Login failed";
          set({
            error: message,
            isLoading: false,
            isAuthenticated: false,
          });
          throw error;
        }
      },

      register: async (username: string, email: string, password: string) => {
        set({ isLoading: true, error: null });
        try {
          const response = await authApi.register(username, email, password);
          set({
            user: response.user,
            token: response.token,
            isAuthenticated: true,
            isLoading: false,
            error: null,
          });
          if (typeof window !== "undefined") {
            localStorage.setItem("token", response.token);
          }
        } catch (error) {
          const message =
            error instanceof Error ? error.message : "Registration failed";
          set({
            error: message,
            isLoading: false,
            isAuthenticated: false,
          });
          throw error;
        }
      },

      logout: () => {
        set({
          user: null,
          token: null,
          isAuthenticated: false,
          error: null,
        });
        if (typeof window !== "undefined") {
          localStorage.removeItem("token");
        }
      },

      setUser: (user: User | null) => {
        set({ user });
      },

      setToken: (token: string | null) => {
        set({ token, isAuthenticated: !!token });
        if (typeof window !== "undefined") {
          if (token) {
            localStorage.setItem("token", token);
          } else {
            localStorage.removeItem("token");
          }
        }
      },

      checkAuth: async () => {
        // Get token from store or localStorage
        const token =
          get().token ||
          (typeof window !== "undefined"
            ? localStorage.getItem("token")
            : null);

        if (!token) {
          set({ isAuthenticated: false, user: null, isLoading: false });
          return;
        }

        // If we have a token but no user, verify it
        if (token && !get().user) {
          set({ isLoading: true });
          try {
            const response = await authApi.getMe();
            set({
              user: response.user,
              token,
              isAuthenticated: true,
              isLoading: false,
            });
          } catch {
            // Token is invalid, clear auth state
            set({
              user: null,
              token: null,
              isAuthenticated: false,
              isLoading: false,
            });
            if (typeof window !== "undefined") {
              localStorage.removeItem("token");
            }
          }
        } else {
          // We have both token and user, just mark as authenticated
          set({ isAuthenticated: true, isLoading: false });
        }
      },

      clearError: () => {
        set({ error: null });
      },
    }),
    {
      name: "auth-storage",
      partialize: (state) => ({
        token: state.token,
        user: state.user,
        isAuthenticated: state.isAuthenticated,
      }),
      onRehydrateStorage: () => (state) => {
        // After rehydration, check auth if we have a token
        if (!state) return;

        if (state.token && !state.user) {
          // Token exists but user not loaded, verify it
          state.checkAuth();
        } else if (state.token && state.user) {
          // Both token and user exist, mark as authenticated
          state.isAuthenticated = true;
          state.isLoading = false;
        } else {
          // No token, mark as not authenticated
          state.isAuthenticated = false;
          state.isLoading = false;
        }
      },
    }
  )
);
