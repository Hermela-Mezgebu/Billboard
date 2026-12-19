"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import axios from "axios";
import {
  AlertCircle,
  ArrowRight,
  CalendarDays,
  ClipboardList,
  Loader2,
  MapPin,
  RefreshCw,
} from "lucide-react";
import { bookingService } from "@/services/api";

interface ClientBooking {
  id: number | string;
  start_date: string;
  end_date: string;
  total_price: number | string;
  status: string;
  billboard?: {
    id: number;
    title?: string | null;
    location?: string | null;
  } | null;
}

type BookingFilter = "all" | "pending" | "approved" | "rejected";

const filters: { label: string; value: BookingFilter }[] = [
  { label: "All bookings", value: "all" },
  { label: "Pending", value: "pending" },
  { label: "Approved", value: "approved" },
  { label: "Rejected", value: "rejected" },
];

function formatDate(value: string) {
  const date = new Date(`${value}T00:00:00`);

  return Number.isNaN(date.getTime())
    ? value
    : new Intl.DateTimeFormat(undefined, {
        year: "numeric",
        month: "short",
        day: "numeric",
      }).format(date);
}

function statusStyles(status: string) {
  switch (status.toLowerCase()) {
    case "approved":
      return "bg-green-100 text-green-700 dark:bg-green-500/10 dark:text-green-400";
    case "rejected":
      return "bg-red-100 text-red-700 dark:bg-red-500/10 dark:text-red-400";
    case "pending":
      return "bg-amber-100 text-amber-700 dark:bg-amber-500/10 dark:text-amber-400";
    default:
      return "bg-slate-100 text-slate-600 dark:bg-slate-700 dark:text-slate-300";
  }
}

export default function ClientBookingsPage() {
  const [bookings, setBookings] = useState<ClientBooking[]>([]);
  const [filter, setFilter] = useState<BookingFilter>("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadBookings = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const response: unknown = await bookingService.getClientBookings();

      if (!Array.isArray(response)) {
        throw new Error("The bookings response was not a list.");
      }

      setBookings(response as ClientBooking[]);
    } catch (requestError: unknown) {
      if (
        axios.isAxiosError<{ message?: string }>(requestError) &&
        requestError.response?.status === 401
      ) {
        setError("Please sign in again to view your bookings.");
      } else if (axios.isAxiosError<{ message?: string }>(requestError)) {
        setError(
          requestError.response?.data?.message ||
            "We couldn't load your bookings. Please try again."
        );
      } else {
        setError(
          requestError instanceof Error
            ? requestError.message
            : "We couldn't load your bookings. Please try again."
        );
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadBookings();
  }, [loadBookings]);

  const filteredBookings = useMemo(
    () =>
      filter === "all"
        ? bookings
        : bookings.filter(
            (booking) => booking.status.toLowerCase() === filter
          ),
    [bookings, filter]
  );

  const counts = useMemo(
    () => ({
      all: bookings.length,
      pending: bookings.filter((booking) => booking.status.toLowerCase() === "pending").length,
      approved: bookings.filter((booking) => booking.status.toLowerCase() === "approved").length,
      rejected: bookings.filter((booking) => booking.status.toLowerCase() === "rejected").length,
    }),
    [bookings]
  );

  return (
    <main className="mx-auto w-full max-w-6xl space-y-6">
      <header className="flex flex-col gap-4 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-brand-card sm:flex-row sm:items-center sm:justify-between sm:p-8">
        <div>
          <p className="mb-2 text-xs font-bold uppercase tracking-[0.2em] text-indigo-600 dark:text-indigo-400">
            Client dashboard
          </p>
          <h1 className="text-3xl font-black tracking-tight text-slate-900 dark:text-white sm:text-4xl">
            My bookings
          </h1>
          <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
            Review the status, dates, and cost of your billboard reservations.
          </p>
        </div>
        <Link
          href="/billboards"
          className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-bold text-white transition hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 dark:focus:ring-offset-brand-card"
        >
          Browse billboards
          <ArrowRight size={16} aria-hidden="true" />
        </Link>
      </header>

      {error && (
        <div
          role="alert"
          className="flex flex-col gap-4 rounded-2xl border border-red-200 bg-red-50 p-4 text-red-700 dark:border-red-900/50 dark:bg-red-950/30 dark:text-red-300 sm:flex-row sm:items-center sm:justify-between"
        >
          <div className="flex items-start gap-3">
            <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
            <p className="text-sm">{error}</p>
          </div>
          <button
            type="button"
            onClick={() => void loadBookings()}
            disabled={loading}
            className="inline-flex items-center justify-center gap-2 self-start rounded-lg border border-red-300 px-3 py-2 text-sm font-semibold transition hover:bg-red-100 disabled:cursor-not-allowed disabled:opacity-60 dark:border-red-800 dark:hover:bg-red-900/40 sm:self-auto"
          >
            <RefreshCw size={15} aria-hidden="true" />
            Try again
          </button>
        </div>
      )}

      {!error && loading ? (
        <div
          className="flex min-h-64 flex-col items-center justify-center rounded-3xl border border-slate-200 bg-white text-slate-500 dark:border-slate-800 dark:bg-brand-card dark:text-slate-400"
          role="status"
          aria-live="polite"
        >
          <Loader2 className="h-8 w-8 animate-spin text-indigo-600" aria-hidden="true" />
          <p className="mt-3 text-sm font-medium">Loading your bookings…</p>
        </div>
      ) : !error && bookings.length === 0 ? (
        <section className="rounded-3xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center dark:border-slate-700 dark:bg-brand-card">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600 dark:bg-indigo-500/10 dark:text-indigo-400">
            <ClipboardList size={26} aria-hidden="true" />
          </div>
          <h2 className="mt-5 text-xl font-bold text-slate-900 dark:text-white">
            No bookings yet
          </h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-slate-500 dark:text-slate-400">
            Your billboard reservations will appear here after you make a booking.
          </p>
          <Link
            href="/billboards"
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-bold text-white transition hover:bg-indigo-700"
          >
            Explore billboards
            <ArrowRight size={16} aria-hidden="true" />
          </Link>
        </section>
      ) : !error ? (
        <section className="space-y-5">
          <div className="flex gap-2 overflow-x-auto rounded-2xl border border-slate-200 bg-white p-2 dark:border-slate-800 dark:bg-brand-card">
            {filters.map((item) => (
              <button
                key={item.value}
                type="button"
                onClick={() => setFilter(item.value)}
                aria-pressed={filter === item.value}
                className={`shrink-0 rounded-xl px-4 py-2.5 text-sm font-semibold transition ${
                  filter === item.value
                    ? "bg-indigo-600 text-white"
                    : "text-slate-500 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white"
                }`}
              >
                {item.label}
                <span className="ml-2 text-xs opacity-75">
                  {counts[item.value]}
                </span>
              </button>
            ))}
          </div>

          {filteredBookings.length === 0 ? (
            <div className="rounded-2xl border border-slate-200 bg-white px-6 py-12 text-center text-sm text-slate-500 dark:border-slate-800 dark:bg-brand-card dark:text-slate-400">
              No {filter} bookings to show.
            </div>
          ) : (
            <div className="grid gap-4">
              {filteredBookings.map((booking) => {
                const billboardName =
                  booking.billboard?.title ||
                  booking.billboard?.location ||
                  "Billboard reservation";
                const amount = Number(booking.total_price);

                return (
                  <article
                    key={booking.id}
                    className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-brand-card sm:p-6"
                  >
                    <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
                      <div className="flex min-w-0 items-start gap-4">
                        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 dark:bg-indigo-500/10 dark:text-indigo-400">
                          <MapPin size={21} aria-hidden="true" />
                        </div>
                        <div className="min-w-0">
                          <h2 className="truncate text-lg font-bold text-slate-900 dark:text-white">
                            {billboardName}
                          </h2>
                          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                            Booking #{booking.id}
                          </p>
                          {booking.billboard?.location &&
                            booking.billboard.title &&
                            booking.billboard.location !== booking.billboard.title && (
                              <p className="mt-2 flex items-center gap-1.5 text-sm text-slate-500 dark:text-slate-400">
                                <MapPin size={14} aria-hidden="true" />
                                {booking.billboard.location}
                              </p>
                            )}
                        </div>
                      </div>

                      <span
                        className={`inline-flex w-fit items-center rounded-full px-3 py-1.5 text-xs font-bold capitalize ${statusStyles(
                          booking.status
                        )}`}
                      >
                        {booking.status}
                      </span>
                    </div>

                    <div className="mt-5 grid gap-4 border-t border-slate-100 pt-5 dark:border-slate-800 sm:grid-cols-3">
                      <div className="flex items-start gap-3">
                        <CalendarDays
                          size={17}
                          className="mt-0.5 shrink-0 text-slate-400"
                          aria-hidden="true"
                        />
                        <div>
                          <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                            Rental dates
                          </p>
                          <p className="mt-1 text-sm font-medium text-slate-700 dark:text-slate-200">
                            {formatDate(booking.start_date)} –{" "}
                            {formatDate(booking.end_date)}
                          </p>
                        </div>
                      </div>
                      <div>
                        <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                          Total
                        </p>
                        <p className="mt-1 text-sm font-bold text-slate-900 dark:text-white">
                          ETB{" "}
                          {Number.isFinite(amount)
                            ? amount.toLocaleString()
                            : "—"}
                        </p>
                      </div>
                      {booking.billboard?.id && (
                        <div className="sm:text-right">
                          <Link
                            href={`/billboards/${booking.billboard.id}`}
                            className="inline-flex items-center gap-1.5 text-sm font-semibold text-indigo-600 hover:text-indigo-700 dark:text-indigo-400 dark:hover:text-indigo-300"
                          >
                            View billboard
                            <ArrowRight size={15} aria-hidden="true" />
                          </Link>
                        </div>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      ) : null}
    </main>
  );
}