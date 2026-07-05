"use client";

export default function AdminNavbar() {
  return (
    <div className="border-b border-slate-200 bg-white">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
        <div className="flex items-center gap-3">
          <span className="inline-flex h-9 w-9 items-center justify-center rounded-2xl bg-indigo-600 text-white font-semibold">
            B
          </span>
          <div>
            <p className="text-xs uppercase tracking-[0.2em] text-slate-400">Admin Panel</p>
            <p className="text-base font-semibold text-slate-900">BLESSTORE</p>
          </div>
        </div>

      </div>
    </div>
  );
}
