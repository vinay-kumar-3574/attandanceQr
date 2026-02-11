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
  login: (email: string, password: string, role: UserRole) => Promise<void>;
  signup: (email: string, password: string, role: UserRole) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | null>(null);

type StoredUser = User & { password: string };

const USERS_STORAGE_KEY = "attendqr_users";
const CURRENT_USER_STORAGE_KEY = "attendqr_current_user";

function loadUsers(): Record<string, StoredUser> {
  if (typeof window === "undefined") return {};
  try {
    const raw = window.localStorage.getItem(USERS_STORAGE_KEY);
    if (!raw) return {};
    return JSON.parse(raw) as Record<string, StoredUser>;
  } catch {
    return {};
  }
}

function saveUsers(users: Record<string, StoredUser>) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(users));
}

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
  const [users, setUsers] = useState<Record<string, StoredUser>>(() => loadUsers());
  const [isLoading] = useState(false);

  const signup = useCallback(
    async (email: string, password: string, role: UserRole) => {
      const normalizedEmail = email.trim().toLowerCase();
      if (!normalizedEmail || !password) {
        throw new Error("Email and password are required");
      }

      if (users[normalizedEmail]) {
        throw new Error("An account with this email already exists");
      }

      const newUser: StoredUser = {
        id: `u_${Date.now()}`,
        email: normalizedEmail,
        full_name: normalizedEmail.split("@")[0] || "User",
        role,
        password,
      };

      const nextUsers = {
        ...users,
        [normalizedEmail]: newUser,
      };

      setUsers(nextUsers);
      saveUsers(nextUsers);

      const { password: _pw, ...publicUser } = newUser;
      setUser(publicUser);
      saveCurrentUser(publicUser);
    },
    [users],
  );

  const login = useCallback(
    async (email: string, password: string, role: UserRole) => {
      const normalizedEmail = email.trim().toLowerCase();
      if (!normalizedEmail || !password) {
        throw new Error("Email and password are required");
      }

      const existingUser = users[normalizedEmail];

      // If the user has signed up before, enforce password + role check.
      if (existingUser) {
        if (existingUser.password !== password) {
          throw new Error("Invalid password");
        }
        if (existingUser.role !== role) {
          throw new Error("Selected role does not match your account");
        }

        const { password: _pw, ...publicUser } = existingUser;
        setUser(publicUser);
        saveCurrentUser(publicUser);
        return;
      }

      // If the email has never been used before, allow login and create a new account on the fly.
      const newUser: StoredUser = {
        id: `u_${Date.now()}`,
        email: normalizedEmail,
        full_name: normalizedEmail.split("@")[0] || "User",
        role,
        password,
      };

      const nextUsers = {
        ...users,
        [normalizedEmail]: newUser,
      };

      setUsers(nextUsers);
      saveUsers(nextUsers);

      const { password: _pw, ...publicUser } = newUser;
      setUser(publicUser);
      saveCurrentUser(publicUser);
    },
    [users],
  );

  const logout = useCallback(() => {
    setUser(null);
    saveCurrentUser(null);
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
