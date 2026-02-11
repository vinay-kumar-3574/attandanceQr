import React, { createContext, useContext, useState, useCallback, useEffect } from "react";
import { api, setAuthToken, clearAuthToken } from "@/lib/api";

export type UserRole = "admin" | "pr" | "member";

export interface User {
  id: string;
  email: string;
  full_name: string;
  role: UserRole;
}

interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  login: (email: string, password: string, role: UserRole) => Promise<void>;
  signup: (email: string, password: string, role: UserRole) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | null>(null);

const CURRENT_USER_STORAGE_KEY = "attendqr_current_user";

function loadCurrentUser(): User | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(CURRENT_USER_STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as User;
  } catch {
    return null;
  }
}

function saveCurrentUser(user: User | null) {
  if (typeof window === "undefined") return;
  if (user) {
    window.localStorage.setItem(CURRENT_USER_STORAGE_KEY, JSON.stringify(user));
  } else {
    window.localStorage.removeItem(CURRENT_USER_STORAGE_KEY);
  }
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(() => loadCurrentUser());
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    // In future we could add a /me endpoint to validate token here.
  }, []);

  const signup = useCallback(async (email: string, password: string, role: UserRole) => {
    setIsLoading(true);
    try {
      const data = await api.post("/auth/signup", { email, password, role });
      const newUser = data.user as User;
      const token = data.token as string;
      setAuthToken(token);
      setUser(newUser);
      saveCurrentUser(newUser);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const login = useCallback(async (email: string, password: string, role: UserRole) => {
    setIsLoading(true);
    try {
      const data = await api.post("/auth/login", { email, password, role });
      const loggedInUser = data.user as User;
      const token = data.token as string;
      setAuthToken(token);
      setUser(loggedInUser);
      saveCurrentUser(loggedInUser);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const logout = useCallback(() => {
    setUser(null);
    saveCurrentUser(null);
    clearAuthToken();
  }, []);

  return (
    <AuthContext.Provider value={{ user, isLoading, login, signup, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
