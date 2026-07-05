"use client";

import { useEffect } from "react";

type AdminErrorProps = {
  error: Error & { digest?: string };
  reset: () => void;
};

export default function AdminError({ error, reset }: AdminErrorProps) {
  useEffect(() => {
    console.error("[admin] dashboard error", error);
  }, [error]);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <div className="mx-auto flex min-h-screen max-w-2xl flex-col items-center justify-center px-6 text-center">
        <p className="text-xs uppercase tracking-[0.2em] text-slate-500">Admin Error</p>
        <h1 className="mt-2 text-2xl font-semibold">Terjadi masalah di dashboard admin</h1>
        <p className="mt-3 text-sm text-slate-600">
          Coba refresh halaman. Jika masih gagal, lihat detail error di console browser.
        </p>
        <pre className="mt-4 w-full overflow-auto rounded-lg bg-white p-4 text-left text-xs text-slate-700 shadow-sm">
{error?.message ?? "Unknown error"}
        </pre>
        {error?.digest && (
          <p className="mt-2 text-xs text-slate-400">Digest: {error.digest}</p>
        )}
        <button
          type="button"
          onClick={reset}
          className="mt-6 rounded-md border border-slate-200 px-4 py-2 text-xs font-semibold uppercase tracking-widest text-slate-600 hover:text-slate-900"
        >
          Coba Lagi
        </button>
      </div>
    </div>
  );
}
