"use client";

import { useEffect, useState } from "react";
import { AlertCircle, Loader2 } from "lucide-react";
import { apiUrl, backendUrl } from "@/lib/backend";

interface Billboard {
  id: number;
  title?: string | null;
  location?: string | null;
  image?: string | null;
  status: string;
}

interface PendingResponse {
  success: boolean;
  data: Billboard[];
}

export default function AdminBillboards() {
  const [list, setList] = useState<Billboard[]>([]);
  const [loading, setLoading] = useState(true);
  const [actionId, setActionId] = useState<number | null>(null);
  const [error, setError] = useState("");

  const load = async () => {
    setError("");
    try {
      const token = localStorage.getItem("token");
      if (!token) throw new Error("Sign in as an administrator to continue.");

      const response = await fetch(apiUrl("admin/billboards/pending"), {
        headers: {
          Accept: "application/json",
          Authorization: `Bearer ${token}`,
        },
      });
      const result: unknown = await response.json();

      if (!response.ok) {
        throw new Error(getErrorMessage(result) || "Failed to load billboards.");
      }
      if (!isPendingResponse(result)) {
        throw new Error("The server returned an unexpected billboard response.");
      }

      setList(result.data);
    } catch (loadError) {
      console.error("Failed to load pending billboards:", loadError);
      setError(
        loadError instanceof Error
          ? loadError.message
          : "Failed to load billboards."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void load();
  }, []);

  const updateStatus = async (id: number, status: "approve" | "reject") => {
    const reason =
      status === "reject" ? window.prompt("Enter a rejection reason:") : null;
    if (status === "reject" && reason === null) return;

    setActionId(id);
    setError("");
    try {
      const token = localStorage.getItem("token");
      if (!token) throw new Error("Sign in as an administrator to continue.");

      const response = await fetch(
        apiUrl(`admin/billboards/${id}/${status}`),
        {
          method: "POST",
          headers: {
            Accept: "application/json",
            Authorization: `Bearer ${token}`,
            ...(status === "reject" && {
              "Content-Type": "application/json",
            }),
          },
          ...(status === "reject" && {
            body: JSON.stringify({ reason }),
          }),
        }
      );
      const result: unknown = await response.json();
      if (!response.ok) {
        throw new Error(getErrorMessage(result) || "Unable to update billboard.");
      }

      await load();
    } catch (actionError) {
      console.error("Failed to update billboard status:", actionError);
      setError(
        actionError instanceof Error
          ? actionError.message
          : "Unable to update billboard."
      );
    } finally {
      setActionId(null);
    }
  };

  return (
    <div className="min-h-screen bg-[#0b0e14] px-4 py-8 text-white sm:px-8 lg:p-10">
      <h1 className="text-3xl mb-6 font-bold">Admin Dashboard</h1>

      {error && (
        <p role="alert" className="mb-6 flex items-center gap-2 text-red-400">
          <AlertCircle aria-hidden="true" size={18} />
          {error}
        </p>
      )}

      {loading ? (
        <div className="flex items-center justify-center gap-3 py-16 text-slate-300">
          <Loader2 className="animate-spin" aria-hidden="true" />
          Loading pending billboards...
        </div>
      ) : list.length === 0 ? (
        <p className="rounded-xl bg-gray-800 p-8 text-center text-slate-300">
          No pending billboards.
        </p>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
          {list.map((billboard) => (
            <article key={billboard.id} className="rounded-xl bg-gray-800 p-4">
              <img
                src={
                  billboard.image
                    ? billboard.image.startsWith("http")
                      ? billboard.image
                      : backendUrl(`/storage/${billboard.image}`)
                    : "/placeholder.jpg"
                }
                alt={billboard.title || "Billboard"}
                className="h-40 w-full rounded object-cover"
              />

              <h2 className="mt-3 font-bold">{billboard.title || "Billboard"}</h2>
              <p className="text-sm text-gray-400">{billboard.location}</p>

              <div className="mt-4 flex flex-wrap gap-3">
                <button
                  type="button"
                  disabled={actionId === billboard.id}
                  onClick={() => void updateStatus(billboard.id, "approve")}
                  className="rounded bg-green-600 px-4 py-2 disabled:opacity-60"
                >
                  {actionId === billboard.id ? "Updating..." : "Approve"}
                </button>
                <button
                  type="button"
                  disabled={actionId === billboard.id}
                  onClick={() => void updateStatus(billboard.id, "reject")}
                  className="rounded bg-red-600 px-4 py-2 disabled:opacity-60"
                >
                  Reject
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}

function isPendingResponse(value: unknown): value is PendingResponse {
  if (typeof value !== "object" || value === null) return false;
  const response = value as Record<string, unknown>;
  return (
    typeof response.success === "boolean" &&
    Array.isArray(response.data) &&
    response.data.every(
      (item) =>
        typeof item === "object" &&
        item !== null &&
        "id" in item &&
        typeof item.id === "number"
    )
  );
}

function getErrorMessage(value: unknown): string | null {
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