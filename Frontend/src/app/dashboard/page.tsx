"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { isAuthenticated } from "@/lib/auth";

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function getDashboardPath(role: unknown): string | null {
  switch (role) {
    case "admin":
      return "/admin";
    case "owner":
      return "/owner";
    case "client":
      return "/client";
    default:
      return null;
  }
}

export default function DashboardPage() {
  const router = useRouter();

  useEffect(() => {
    if (!isAuthenticated()) {
      router.replace("/auth");
      return;
    }

    const storedUser = localStorage.getItem("user");
    if (!storedUser) {
      router.replace("/auth");
      return;
    }

    let user: unknown;
    try {
      user = JSON.parse(storedUser);
    } catch (error) {
      console.error("Unable to read the stored user profile:", error);
      router.replace("/auth");
      return;
    }

    const destination =
      isRecord(user) && typeof user.role === "string"
        ? getDashboardPath(user.role)
        : null;

    if (destination) {
      router.replace(destination);
    } else {
      router.replace("/auth");
    }
  }, [router]);

  return (
    <main
      className="flex min-h-[50vh] items-center justify-center px-4"
      aria-live="polite"
      aria-busy="true"
    >
      <div className="flex flex-col items-center gap-3 text-center">
        <Loader2 className="h-8 w-8 animate-spin text-indigo-600" />
        <p className="text-sm font-medium text-slate-500">
          Opening your dashboard...
        </p>
      </div>
    </main>
  );
}
