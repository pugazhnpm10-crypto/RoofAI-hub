"use client";
import { useEffect } from "react";
import { useAuthStore } from "./useAuthStore";
import { authService } from "@/services/auth";

export function useAuth() {
  const { user, token, isLoading, setUser, setToken, setLoading, logout } =
    useAuthStore();

  useEffect(() => {
    const storedToken = localStorage.getItem("access_token");
    if (storedToken) {
      setToken(storedToken);
      authService
        .me()
        .then((u) => setUser(u))
        .catch(() => logout())
        .finally(() => setLoading(false));
    } else {
      setLoading(false);
    }
  }, []); // eslint-disable-line

  const login = async (token: string) => {
    setToken(token);
    const u = await authService.me();
    setUser(u);
  };

  return { user, token, isLoading, login, logout };
}
