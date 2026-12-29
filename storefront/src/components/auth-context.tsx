"use client";

import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";
import { apiFetch, ApiError } from "@/lib/api";
import type { Customer } from "@/lib/types";

interface AuthContextValue {
  customer: Customer | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, phone: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  refresh: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [customer, setCustomer] = useState<Customer | null>(null);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    try {
      const data = await apiFetch<{ customer: Customer }>("/user/auth/me");
      setCustomer(data.customer);
    } catch {
      setCustomer(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const login = useCallback(async (email: string, password: string) => {
    const data = await apiFetch<{ customer: Customer }>("/user/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    });
    setCustomer(data.customer);
  }, []);

  const register = useCallback(async (name: string, email: string, phone: string, password: string) => {
    const data = await apiFetch<{ customer: Customer }>("/user/auth/register", {
      method: "POST",
      body: JSON.stringify({ name, email, phone, password }),
    });
    setCustomer(data.customer);
  }, []);

  const logout = useCallback(async () => {
    await apiFetch("/user/auth/logout", { method: "POST" });
    setCustomer(null);
  }, []);

  return (
    <AuthContext.Provider value={{ customer, loading, login, register, logout, refresh }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}

export { ApiError };
