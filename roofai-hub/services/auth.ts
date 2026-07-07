import { api } from "@/lib/api";
import type { AuthTokens, LoginCredentials, RegisterData, User } from "@/types";

export const authService = {
  async login(credentials: LoginCredentials): Promise<AuthTokens> {
    const { data } = await api.post<AuthTokens>("/auth/login", {
      email: credentials.email,
      password: credentials.password,
    });

    return data;
  },

  async register(payload: RegisterData): Promise<User> {
    const { data } = await api.post<User>("/auth/register", payload);
    return data;
  },

  async me(): Promise<User> {
    const { data } = await api.get<User>("/auth/me");
    return data;
  },

  logout() {
    if (typeof window !== "undefined") {
      localStorage.removeItem("access_token");
    }
  },
};