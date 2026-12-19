"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { apiUrl } from "@/lib/backend";

type UserRole = "client" | "owner" | "admin";

interface AuthResponse {
  token: string;
  user: {
    id: string | number;
    email: string;
    name: string;
    role: UserRole;
  };
}

export default function AuthPage() {
  const [isSignIn, setIsSignIn] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [login, setLogin] = useState({
    email: "",
    password: "",
  });

  const [register, setRegister] = useState<{
    name: string;
    email: string;
    role: "" | "client" | "owner";
    password: string;
    password_confirmation: string;
  }>({
    name: "",
    email: "",
    role: "",
    password: "",
    password_confirmation: "",
  });

  const handleLogin = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");
    setLoading(true);

    try {
      const response = await fetch(apiUrl("login"), {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify(login),
      });
      const payload: unknown = await response.json();

      if (!response.ok) {
        throw new Error(getResponseMessage(payload) || "Sign in failed.");
      }
      if (!isAuthResponse(payload)) {
        throw new Error("The server returned an invalid sign-in response.");
      }

      storeSession(payload);
    } catch (loginError) {
      console.error("Sign-in failed:", loginError);
      setError(
        loginError instanceof Error
          ? loginError.message
          : "Sign in failed. Try again."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");

    if (register.password !== register.password_confirmation) {
      setError("Passwords do not match.");
      return;
    }
    if (!register.role) {
      setError("Choose an account type.");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch(apiUrl("register"), {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({
          name: register.name,
          email: register.email,
          password: register.password,
          role: register.role,
        }),
      });
      const payload: unknown = await response.json();

      if (!response.ok) {
        throw new Error(getResponseMessage(payload) || "Registration failed.");
      }
      if (!isAuthResponse(payload)) {
        throw new Error("The server returned an invalid registration response.");
      }

      storeSession(payload);
    } catch (registerError) {
      console.error("Registration failed:", registerError);
      setError(
        registerError instanceof Error
          ? registerError.message
          : "Registration failed. Try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-900 px-4">
      <div className="w-full max-w-md bg-gray-800 rounded-2xl p-6 shadow-lg">
        {/* TABS */}
        <div className="flex mb-6 border-b border-gray-700">
          <button
            onClick={() => setIsSignIn(true)}
            className={`w-1/2 pb-2 ${
              isSignIn ? "border-b-2 border-blue-500 text-white" : "text-gray-400"
            }`}
          >
            Sign In
          </button>

          <button
            onClick={() => setIsSignIn(false)}
            className={`w-1/2 pb-2 ${
              !isSignIn ? "border-b-2 border-blue-500 text-white" : "text-gray-400"
            }`}
          >
            Sign Up
          </button>
        </div>

        {/* SIGN IN */}
        {isSignIn ? (
          <form onSubmit={handleLogin} className="space-y-4">
            <input
              type="email"
              placeholder="Email"
              required
              autoComplete="email"
              value={login.email}
              onChange={(e) =>
                setLogin({ ...login, email: e.target.value })
              }
              className="w-full p-3 rounded bg-gray-700 text-white"
            />

            <input
              type="password"
              placeholder="Password"
              required
              autoComplete="current-password"
              value={login.password}
              onChange={(e) =>
                setLogin({ ...login, password: e.target.value })
              }
              className="w-full p-3 rounded bg-gray-700 text-white"
            />

            <div className="flex justify-between text-sm text-gray-400">
              <span>Remember me</span>
              <Link href="/auth/forgot-password" className="text-blue-400">
                Forgot password?
              </Link>
            </div>

            {error && <p role="alert" className="text-sm text-red-400">{error}</p>}

            <button
              disabled={loading}
              className="w-full bg-indigo-600 py-3 rounded text-white disabled:opacity-60"
            >
              {loading ? "Signing in..." : "Sign In"}
            </button>
          </form>
        ) : (
          /* SIGN UP */
          <form onSubmit={handleRegister} className="space-y-4">
            <input
              type="text"
              placeholder="Full Name"
              required
              autoComplete="name"
              value={register.name}
              onChange={(e) =>
                setRegister({ ...register, name: e.target.value })
              }
              className="w-full p-3 rounded bg-gray-700 text-white"
            />

            <select
              required
              value={register.role}
              onChange={(e) => {
                const selectedRole = e.target.value;
                setRegister({
                  ...register,
                  role:
                    selectedRole === "client" || selectedRole === "owner"
                      ? selectedRole
                      : "",
                });
              }}
              className="w-full p-3 rounded bg-gray-700 text-white"
            >
              <option value="">Select Role</option>
              <option value="client">Client</option>
              <option value="owner">Owner</option>
            </select>

            <input
              type="email"
              placeholder="Email"
              required
              autoComplete="email"
              value={register.email}
              onChange={(e) =>
                setRegister({ ...register, email: e.target.value })
              }
              className="w-full p-3 rounded bg-gray-700 text-white"
            />

            <input
              type="password"
              placeholder="Password"
              required
              autoComplete="new-password"
              value={register.password}
              onChange={(e) =>
                setRegister({ ...register, password: e.target.value })
              }
              className="w-full p-3 rounded bg-gray-700 text-white"
            />

            <input
              type="password"
              placeholder="Confirm Password"
              required
              autoComplete="new-password"
              value={register.password_confirmation}
              onChange={(e) =>
                setRegister({
                  ...register,
                  password_confirmation: e.target.value,
                })
              }
              className="w-full p-3 rounded bg-gray-700 text-white"
            />

            {error && <p role="alert" className="text-sm text-red-400">{error}</p>}

            <button
              disabled={loading}
              className="w-full bg-indigo-600 py-3 rounded text-white disabled:opacity-60"
            >
              {loading ? "Creating account..." : "Sign Up"}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}

function isAuthResponse(value: unknown): value is AuthResponse {
  if (typeof value !== "object" || value === null) return false;
  const response = value as Record<string, unknown>;
  if (
    typeof response.token !== "string" ||
    typeof response.user !== "object" ||
    response.user === null
  ) {
    return false;
  }

  const user = response.user as Record<string, unknown>;
  return (
    (typeof user.id === "string" || typeof user.id === "number") &&
    typeof user.email === "string" &&
    typeof user.name === "string" &&
    (user.role === "client" || user.role === "owner" || user.role === "admin")
  );
}

function getResponseMessage(value: unknown): string | null {
  if (
    typeof value === "object" &&
    value !== null &&
    "message" in value &&
    typeof value.message === "string"
  ) {
    return value.message;
  }
  return null;
}

function storeSession(response: AuthResponse) {
  localStorage.setItem("token", response.token);
  localStorage.setItem("user", JSON.stringify(response.user));

  const destination =
    response.user.role === "admin"
      ? "/admin"
      : response.user.role === "owner"
        ? "/owner"
        : "/client";
  window.location.href = destination;
}