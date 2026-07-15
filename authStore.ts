import { create } from "zustand";
import { api } from "@/lib/apiClient";

export type UserRole = "super_admin" | "auction_manager" | "team_owner" | "viewer";

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  team?: { _id: string; name: string; shortName: string; logo?: string } | null;
  avatar?: string;
}

interface AuthState {
  user: AuthUser | null;
  loading: boolean;
  fetchMe: () => Promise<void>;
  login: (email: string, password: string) => Promise<AuthUser>;
  logout: () => Promise<void>;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  loading: true,

  fetchMe: async () => {
    try {
      const res = await api.get<AuthUser>("/auth/me");
      set({ user: res.data ?? null, loading: false });
    } catch {
      set({ user: null, loading: false });
    }
  },

  login: async (email, password) => {
    const res = await api.post<AuthUser>("/auth/login", { email, password });
    set({ user: res.data ?? null, loading: false });
    if (!res.data) throw new Error("Login failed");
    return res.data;
  },

  logout: async () => {
    await api.post("/auth/logout");
    set({ user: null, loading: false });
  },
}));
