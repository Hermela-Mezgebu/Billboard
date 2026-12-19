"use client";

import { useState, type FormEvent } from "react";
import { AlertCircle, CheckCircle, Loader2 } from "lucide-react";
import { createBillboard } from "@/lib/api";

export default function UploadBillboard() {
  const [form, setForm] = useState({
    title: "",
    location: "",
    description: "",
    screen_size: "",
    price: "",
    type: "",
  });

  const [file, setFile] = useState<File | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");
    setSuccess("");

    if (!localStorage.getItem("token")) {
      setError("Sign in as a billboard owner before submitting a listing.");
      return;
    }
    if (!file || !file.type.startsWith("image/")) {
      setError("Choose an image file for the billboard.");
      return;
    }

    const formData = new FormData();

    Object.entries(form).forEach(([key, value]) => {
      formData.append(key, value);
    });
    formData.append("media", file);

    try {
      setSaving(true);
      await createBillboard(formData);
      setSuccess("Billboard submitted for admin approval.");
      setForm({
        title: "",
        location: "",
        description: "",
        screen_size: "",
        price: "",
        type: "",
      });
      setFile(null);
    } catch (submitError) {
      console.error("Billboard upload failed:", submitError);
      setError(
        submitError instanceof Error
          ? submitError.message
          : "Unable to submit this billboard."
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="mx-auto w-full max-w-3xl space-y-6 px-4 py-8 sm:px-6 lg:py-12">
      <header>
        <h1 className="text-3xl font-bold text-slate-900 dark:text-white">
          Add a Billboard
        </h1>
        <p className="mt-2 text-slate-500">
          Submitted listings are reviewed before they become available.
        </p>
      </header>

      {error && (
        <p role="alert" className="flex items-center gap-2 text-red-600">
          <AlertCircle aria-hidden="true" size={18} />
          {error}
        </p>
      )}
      {success && (
        <p role="status" className="flex items-center gap-2 text-green-700">
          <CheckCircle aria-hidden="true" size={18} />
          {success}
        </p>
      )}

      <form onSubmit={handleSubmit} className="space-y-4 rounded-2xl border bg-white p-5 shadow-sm sm:p-8">
        <label className="block space-y-2">
          <span>Title</span>
          <input
            required
            value={form.title}
            onChange={(event) => setForm({ ...form, title: event.target.value })}
            className="w-full rounded-xl border p-3"
          />
        </label>
        <label className="block space-y-2">
          <span>Location</span>
          <input
            required
            value={form.location}
            onChange={(event) => setForm({ ...form, location: event.target.value })}
            className="w-full rounded-xl border p-3"
          />
        </label>
        <label className="block space-y-2">
          <span>Description</span>
          <textarea
            required
            value={form.description}
            onChange={(event) => setForm({ ...form, description: event.target.value })}
            className="min-h-28 w-full rounded-xl border p-3"
          />
        </label>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block space-y-2">
            <span>Screen size</span>
            <input
              required
              value={form.screen_size}
              onChange={(event) => setForm({ ...form, screen_size: event.target.value })}
              className="w-full rounded-xl border p-3"
            />
          </label>
          <label className="block space-y-2">
            <span>Price</span>
            <input
              required
              type="number"
              min="1"
              step="0.01"
              value={form.price}
              onChange={(event) => setForm({ ...form, price: event.target.value })}
              className="w-full rounded-xl border p-3"
            />
          </label>
        </div>
        <label className="block space-y-2">
          <span>Type</span>
          <input
            required
            value={form.type}
            onChange={(event) => setForm({ ...form, type: event.target.value })}
            className="w-full rounded-xl border p-3"
          />
        </label>
        <label className="block space-y-2">
          <span>Billboard image</span>
          <input
            required
            type="file"
            accept="image/*"
            onChange={(event) => setFile(event.target.files?.[0] || null)}
            className="w-full rounded-xl border p-3"
          />
        </label>

        <button
          type="submit"
          disabled={saving}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-6 py-3 font-semibold text-white disabled:opacity-60 sm:w-auto"
        >
          {saving && <Loader2 aria-hidden="true" className="h-4 w-4 animate-spin" />}
          {saving ? "Submitting..." : "Submit for review"}
        </button>
      </form>
    </div>
  );
}