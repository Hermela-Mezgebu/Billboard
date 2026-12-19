"use client";

import { useState, type FormEvent } from "react";
import { apiUrl } from "@/lib/backend";

export default function AdminLogin() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleLogin = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");
    setLoading(true);

    try {
      const response = await fetch(apiUrl("login"), {
        method: "POST",
        headers: {
          Accept: "application/json",
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email, password }),
      });
      const result: unknown = await response.json();

      if (!response.ok || !isAdminLoginResponse(result)) {
        setError(
          isLoginErrorResponse(result)
            ? result.message
            : "Unable to sign in with these credentials."
        );
        return;
      }

      if (result.user.role !== "admin") {
        setError("This account does not have administrator access.");
        return;
      }

      localStorage.setItem("token", result.token);
      localStorage.setItem("user", JSON.stringify(result.user));
      window.location.href = "/admin";
    } catch (requestError) {
      console.error("Admin login failed:", requestError);
      setError("Unable to reach the sign-in service. Try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-950 px-4 text-white">
      <div className="w-full max-w-sm rounded-2xl bg-slate-900 p-8 sm:p-10">
        <h2 className="text-2xl font-bold mb-6">Admin Login</h2>

        <form onSubmit={handleLogin} className="space-y-4">
          <label className="block text-sm" htmlFor="admin-email">
            Email
          </label>
          <input
            id="admin-email"
            type="email"
            autoComplete="username"
            required
            className="w-full rounded bg-slate-800 p-3"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
          />

          <label className="block text-sm" htmlFor="admin-password">
            Password
          </label>
          <input
            id="admin-password"
            type="password"
            autoComplete="current-password"
            required
            className="w-full rounded bg-slate-800 p-3"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
          />

          {error && <p role="alert" className="text-sm text-red-400">{error}</p>}

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded bg-indigo-600 py-3 font-bold disabled:opacity-60"
          >
            {loading ? "Signing in..." : "Login"}
          </button>
        </form>
      </div>
    </div>
  );
}

interface AdminLoginUser {
  id: string | number;
  email: string;
  name: string;
  role: string;
}

interface AdminLoginResponse {
  token: string;
  user: AdminLoginUser;
}

function isAdminLoginResponse(value: unknown): value is AdminLoginResponse {
  if (typeof value !== "object" || value === null) return false;
  const result = value as Record<string, unknown>;
  if (typeof result.token !== "string" || typeof result.user !== "object" || result.user === null) {
    return false;
  }
  const user = result.user as Record<string, unknown>;
  return (
    (typeof user.id === "string" || typeof user.id === "number") &&
    typeof user.email === "string" &&
    typeof user.name === "string" &&
    typeof user.role === "string"
  );
}

function isLoginErrorResponse(value: unknown): value is { message: string } {
  return (
    typeof value === "object" &&
    value !== null &&
    "message" in value &&
    typeof value.message === "string"
  );
}