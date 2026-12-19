"use client";

import { useEffect, useState } from "react";
import axios from "axios";
import { AlertCircle } from "lucide-react";
import { apiUrl } from "@/lib/backend";

interface AdminBooking {
  id: number;
  start_date: string;
  end_date: string;
}

export default function AdminBookings() {
  const [data, setData] = useState<AdminBooking[]>([]);
  const [error, setError] = useState("");

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) {
      setError("Sign in as an administrator to view bookings.");
      return;
    }

    axios
      .get<AdminBooking[]>(apiUrl("admin/bookings"), {
        headers: { Authorization: `Bearer ${token}` },
      })
      .then((response) => setData(response.data))
      .catch((requestError: unknown) => {
        console.error("Unable to load admin bookings:", requestError);
        setError("Unable to load bookings.");
      });
  }, []);

  const approve = async (id: number) => {
    const token = localStorage.getItem("token");
    if (!token) {
      setError("Sign in as an administrator to approve bookings.");
      return;
    }

    try {
      await axios.post(
        apiUrl(`admin/bookings/${id}/approve`),
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setData((bookings) => bookings.filter((booking) => booking.id !== id));
    } catch (requestError) {
      console.error("Unable to approve admin booking:", requestError);
      setError("Unable to approve this booking.");
    }
  };

  return (
    <div className="min-h-screen px-4 py-8 text-white sm:px-8">
      {error && (
        <p role="alert" className="mb-5 flex items-center gap-2 text-red-400">
          <AlertCircle aria-hidden="true" size={18} />
          {error}
        </p>
      )}
      {data.map((b) => (
        <div key={b.id} className="border p-4 mb-4">
          <p>{b.start_date} → {b.end_date}</p>
          <button
            type="button"
            onClick={() => void approve(b.id)}
            className="bg-green-600 px-4 py-2"
          >
            Approve
          </button>
        </div>
      ))}
    </div>
  );
}