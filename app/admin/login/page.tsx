"use client";

import { FormEvent, useEffect, useState } from "react";

type Message = { type: "error" | "success"; text: string } | null;

export default function AdminLoginPage() {
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<Message>(null);

  useEffect(() => {
    const raw = localStorage.getItem("adminSession");
    if (!raw) return;
    try {
      const parsed = JSON.parse(raw) as { expiresAt?: number };
      if (parsed.expiresAt && Date.now() < parsed.expiresAt) {
        window.location.href = "/admin";
      }
    } catch {
      localStorage.removeItem("adminSession");
    }
  }, []);

  const onSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setMessage(null);
    setLoading(true);
    const form = e.currentTarget;
    const payload = {
      email: (form.elements.namedItem("email") as HTMLInputElement).value,
      password: (form.elements.namedItem("password") as HTMLInputElement).value,
    };

    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = (await res.json()) as { ok: boolean; message: string };
      if (!res.ok) throw new Error(data.message || "Login admin gagal");
      const expiresAt = Date.now() + 30 * 60 * 1000;
      localStorage.setItem("adminSession", JSON.stringify({ email: payload.email, expiresAt }));
      window.location.href = "/admin";
    } catch (err) {
      const text = err instanceof Error ? err.message : "Login admin gagal";
      setMessage({ type: "error", text });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center px-6">
      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
        <div className="mb-6">
          <p className="text-xs uppercase tracking-[0.2em] text-slate-500">Admin Panel</p>
          <h1 className="mt-2 text-2xl font-semibold text-slate-900">Login Admin</h1>
          <p className="mt-2 text-sm text-slate-500">Masuk untuk mengelola BLESSTORE.</p>
        </div>
        <form className="space-y-4" onSubmit={onSubmit}>
          <div>
            <label className="text-xs font-medium uppercase tracking-widest text-slate-500">Email</label>
            <input
              type="email"
              name="email"
              required
              className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              placeholder="admin@blesstore.com"
            />
          </div>
          <div>
            <label className="text-xs font-medium uppercase tracking-widest text-slate-500">Password</label>
            <input
              type="password"
              name="password"
              required
              className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              placeholder="••••••••"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-xl bg-indigo-600 px-4 py-3 text-sm font-semibold uppercase tracking-widest text-white hover:bg-indigo-500 disabled:opacity-60"
          >
            {loading ? "Memproses..." : "Masuk"}
          </button>
        </form>
        {message && (
          <p className={message.type === "error" ? "mt-4 text-sm text-red-600" : "mt-4 text-sm text-green-600"}>
            {message.text}
          </p>
        )}
      </div>
    </div>
  );
}
