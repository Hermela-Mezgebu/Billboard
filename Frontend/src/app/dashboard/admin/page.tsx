"use client";

import { useEffect, useState } from "react";
import { AlertCircle, Loader2 } from "lucide-react";
import {
  approveBillboard,
  getPendingBillboards,
  rejectBillboard,
} from "@/lib/api";

interface PendingBillboard {
  id: number;
  title?: string | null;
  location?: string | null;
  image?: string | null;
}

interface PendingBillboardResponse {
  success: boolean;
  data: PendingBillboard[];
}

export default function AdminDashboard() {
  const [billboards, setBillboards] = useState<PendingBillboard[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchPending = async () => {
    setError("");
    try {
      const result: unknown = await getPendingBillboards();
      if (!isPendingBillboardResponse(result)) {
        throw new Error("The server returned an unexpected billboard response.");
      }
      setBillboards(result.data);
    } catch (fetchError) {
      console.error("Unable to load pending billboards:", fetchError);
      setError(
        fetchError instanceof Error
          ? fetchError.message
          : "Unable to load pending billboards."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void fetchPending();
  }, []);

  const approve = async (id: number) => {
    try {
      await approveBillboard(id);
      await fetchPending();
    } catch (actionError) {
      setError(
        actionError instanceof Error
          ? actionError.message
          : "Unable to approve billboard."
      );
    }
  };

  const reject = async (id: number) => {
    const reason = window.prompt("Enter a rejection reason:");
    if (reason === null) return;

    try {
      await rejectBillboard(id, reason);
      await fetchPending();
    } catch (actionError) {
      setError(
        actionError instanceof Error
          ? actionError.message
          : "Unable to reject billboard."
      );
    }
  };

  return (
    <div className="min-h-screen px-4 py-8 sm:px-8">
      <h1 className="text-2xl font-bold mb-6">Pending Billboards</h1>

      {error && (
        <p role="alert" className="mb-5 flex items-center gap-2 text-red-600">
          <AlertCircle aria-hidden="true" size={18} />
          {error}
        </p>
      )}
      {loading ? (
        <div className="flex items-center justify-center gap-3 py-16 text-slate-500">
          <Loader2 className="animate-spin" aria-hidden="true" />
          Loading pending billboards...
        </div>
      ) : billboards.length === 0 ? (
        <p className="rounded-xl border bg-white p-8 text-center text-slate-500">
          No pending billboards.
        </p>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {billboards.map((billboard) => (
            <article key={billboard.id} className="rounded-lg border bg-white p-4">
              <img
                src={billboard.image || "/placeholder.jpg"}
                alt={billboard.title || "Billboard"}
                className="h-48 w-full object-cover"
              />
              <h2 className="mt-3 text-xl font-bold">
                {billboard.title || "Billboard"}
              </h2>
              <p>{billboard.location}</p>
              <div className="mt-4 flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() => void approve(billboard.id)}
                  className="rounded bg-green-600 px-4 py-2 text-white"
                >
                  Approve
                </button>
                <button
                  type="button"
                  onClick={() => void reject(billboard.id)}
                  className="rounded bg-red-600 px-4 py-2 text-white"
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

function isPendingBillboardResponse(
  value: unknown
): value is PendingBillboardResponse {
  if (typeof value !== "object" || value === null) return false;
  const response = value as Record<string, unknown>;
  return (
    response.success === true &&
    Array.isArray(response.data) &&
    response.data.every(isPendingBillboard)
  );
}

function isPendingBillboard(value: unknown): value is PendingBillboard {
  if (typeof value !== "object" || value === null || !("id" in value)) {
    return false;
  }
  const billboard = value as Record<string, unknown>;
  return typeof billboard.id === "number";
}