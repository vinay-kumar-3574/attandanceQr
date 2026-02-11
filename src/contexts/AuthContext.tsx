import React, { createContext, useContext, useState, useCallback } from "react";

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
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | null>(null);

// Mock users for frontend development
const MOCK_USERS: Record<string, User & { password: string }> = {
  "admin@example.com": {
    id: "u1",
    email: "admin@example.com",
    full_name: "Admin User",
    role: "admin",
    password: "admin123",
  },
  "pr@example.com": {
    id: "u2",
    email: "pr@example.com",
    full_name: "PR Team User",
    role: "pr",
    password: "pr123",
  },
  "member@example.com": {
    id: "u3",
    email: "member@example.com",
    full_name: "John Member",
    role: "member",
    password: "member123",
  },
};

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading] = useState(false);

  const login = useCallback(async (email: string, password: string) => {
    const mockUser = MOCK_USERS[email];
    if (!mockUser || mockUser.password !== password) {
      throw new Error("Invalid email or password");
    }
    const { password: _, ...userData } = mockUser;
    setUser(userData);
  }, []);

  const logout = useCallback(() => {
    setUser(null);
  }, []);

  return (
    <AuthContext.Provider value={{ user, isLoading, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
