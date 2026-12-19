"use client";

import { createContext, useContext, useEffect, useState, ReactNode } from "react";

type UserRole = "admin" | "owner" | "client";

interface User {
  id: string | number;
  email: string;
  name: string;
  role: UserRole;
}

interface AuthContextType {
  user: User | null;
  setUser: (user: User | null) => void;
  role: UserRole | null;
  setRole: (role: UserRole | null) => void;
}

const AuthContext = createContext<AuthContextType | null>(null);

function isUser(value: unknown): value is User {
  if (typeof value !== "object" || value === null) return false;

  const user = value as Record<string, unknown>;
  return (
    (typeof user.id === "string" || typeof user.id === "number") &&
    typeof user.email === "string" &&
    typeof user.name === "string" &&
    (user.role === "admin" || user.role === "owner" || user.role === "client")
  );
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [role, setRole] = useState<UserRole | null>(null);

  useEffect(() => {
    const token = localStorage.getItem("token");
    const storedUser = localStorage.getItem("user");
    if (!token || !storedUser) return;

    try {
      const parsedUser: unknown = JSON.parse(storedUser);
      if (!isUser(parsedUser)) {
        console.error("Stored user profile has an unsupported shape.");
        return;
      }

      setUser(parsedUser);
      setRole(parsedUser.role);
    } catch (error) {
      console.error("Unable to read the stored user profile:", error);
    }
  }, []);

  return (
    <AuthContext.Provider value={{ user, setUser, role, setRole }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within AuthProvider");
  }
  return context;
}
