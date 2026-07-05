"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";

type ReportSummary = {
  orderCount: number;
  completedCount: number;
  cancelledCount: number;
  paidCount: number;
  revenue: number;
  avgOrderValue: number;
};

type ReportItem = {
  status: string;
  total: number;
};

type DailySale = {
  date: string;
  orderCount: number;
  revenue: number;
};

type TopProduct = {
  productId: number;
  name: string;
  qtySold: number;
  revenue: number;
};

type LowStockItem = {
  productId: number;
  productName: string;
  category: string;
  variantLabel: string;
  stock: number;
  threshold: number;
};

type ReportData = {
  rangeDays: number;
  summary: ReportSummary;
  orderStatus: ReportItem[];
  paymentStatus: ReportItem[];
  dailySales: DailySale[];
  topProducts: TopProduct[];
  lowStock: LowStockItem[];
};

type AdminReportsPageProps = {
  embedded?: boolean;
};

const emptyReport: ReportData = {
  rangeDays: 30,
  summary: {
    orderCount: 0,
    completedCount: 0,
    cancelledCount: 0,
    paidCount: 0,
    revenue: 0,
    avgOrderValue: 0,
  },
  orderStatus: [],
  paymentStatus: [],
  dailySales: [],
  topProducts: [],
  lowStock: [],
};

const formatStatus = (status: string) =>
  status === "pending"
    ? "Pending"
    : status === "paid"
      ? "Paid"
      : status === "processing"
        ? "Diproses"
        : status === "shipped"
          ? "Dikirim"
          : status === "completed"
            ? "Selesai"
            : status === "cancelled"
              ? "Batal"
              : status;

const formatPaymentStatus = (status: string) =>
  status === "unpaid"
    ? "Belum Bayar"
    : status === "needs_review"
      ? "Perlu Review"
      : status === "verified"
        ? "Terverifikasi"
        : status === "rejected"
          ? "Ditolak"
          : status === "cod"
            ? "COD"
            : status;

export default function AdminReportsPage({ embedded = false }: AdminReportsPageProps = {}) {
  const [allowed, setAllowed] = useState(false);
  const [report, setReport] = useState<ReportData>(emptyReport);
  const [rangeDays, setRangeDays] = useState(30);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

  useEffect(() => {
    const raw = localStorage.getItem("adminSession");
    if (!raw) {
      window.location.href = "/admin/login";
      return;
    }
    try {
      const parsed = JSON.parse(raw) as { expiresAt?: number };
      if (!parsed.expiresAt || Date.now() > parsed.expiresAt) {
        localStorage.removeItem("adminSession");
        window.location.href = "/admin/login";
        return;
      }
      setAllowed(true);
    } catch {
      localStorage.removeItem("adminSession");
      window.location.href = "/admin/login";
    }
  }, []);

  const loadReport = useCallback(async () => {
    try {
      setLoading(true);
      setMessage(null);
      const res = await fetch(`/api/admin/reports?range=${rangeDays}`, { cache: "no-store" });
      const data = (await res.json()) as { ok: boolean; message?: string; data?: ReportData };
      if (!res.ok || !data.ok || !data.data) throw new Error(data.message || "Gagal memuat laporan");
      setReport(data.data);
    } catch (err) {
      setMessage({ type: "error", text: err instanceof Error ? err.message : "Gagal memuat laporan" });
    } finally {
      setLoading(false);
    }
  }, [rangeDays]);

  useEffect(() => {
    if (!allowed) return;
    void loadReport();
  }, [allowed, loadReport]);

  const maxDailyRevenue = useMemo(
    () => Math.max(1, ...report.dailySales.map((item) => item.revenue)),
    [report.dailySales]
  );

  const completionRate = useMemo(() => {
    if (report.summary.orderCount === 0) return 0;
    return Math.round((report.summary.completedCount / report.summary.orderCount) * 100);
  }, [report.summary.completedCount, report.summary.orderCount]);

  if (!allowed) return null;

  return (
    <div className={embedded ? "space-y-6" : "min-h-screen bg-slate-50 px-6 py-8"}>
      <div className={embedded ? "w-full" : "mx-auto max-w-7xl"}>
        {!embedded && (
          <Link href="/admin" className="text-xs font-semibold uppercase tracking-widest text-indigo-600">
            {"<-"} Kembali ke Dashboard
          </Link>
        )}

        <div className={embedded ? "flex flex-wrap items-end justify-between gap-4" : "mt-4 flex flex-wrap items-end justify-between gap-4"}>
          <div>
            <h1 className="text-2xl font-semibold text-slate-900">Laporan & Statistik</h1>
            <p className="mt-2 text-sm text-slate-500">
              Pantau omzet, status order, produk terlaris, dan stok menipis BLESSTORE.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <select
              value={rangeDays}
              onChange={(e) => setRangeDays(Number(e.target.value))}
              className="rounded-xl border border-slate-200 px-4 py-2 text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
              <option value={7}>7 hari</option>
              <option value={30}>30 hari</option>
              <option value={90}>90 hari</option>
              <option value={365}>1 tahun</option>
            </select>
            <button
              type="button"
              onClick={() => void loadReport()}
              className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold uppercase tracking-widest text-slate-600"
            >
              Refresh
            </button>
          </div>
        </div>

        {message && (
          <div
            className={
              message.type === "error"
                ? "mt-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-2 text-sm text-rose-600"
                : "mt-4 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2 text-sm text-emerald-600"
            }
          >
            {message.text}
          </div>
        )}

        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
            <p className="text-xs uppercase tracking-widest text-slate-400">Omzet</p>
            <p className="mt-2 text-2xl font-semibold text-emerald-600">
              Rp {report.summary.revenue.toLocaleString("id-ID")}
            </p>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
            <p className="text-xs uppercase tracking-widest text-slate-400">Total Order</p>
            <p className="mt-2 text-2xl font-semibold text-slate-900">{report.summary.orderCount}</p>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
            <p className="text-xs uppercase tracking-widest text-slate-400">Order Selesai</p>
            <p className="mt-2 text-2xl font-semibold text-indigo-600">{report.summary.completedCount}</p>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
            <p className="text-xs uppercase tracking-widest text-slate-400">Rata-rata Order</p>
            <p className="mt-2 text-2xl font-semibold text-slate-900">
              Rp {Math.round(report.summary.avgOrderValue).toLocaleString("id-ID")}
            </p>
          </div>
          <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4 shadow-sm">
            <p className="text-xs uppercase tracking-widest text-amber-700">Stok Menipis</p>
            <p className="mt-2 text-2xl font-semibold text-amber-800">{report.lowStock.length}</p>
          </div>
        </div>

        <div className="mt-6 grid gap-6 lg:grid-cols-[1.35fr_0.9fr]">
          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-base font-semibold text-slate-900">Tren Penjualan Harian</h2>
                <p className="mt-1 text-xs text-slate-500">Periode {report.rangeDays} hari terakhir</p>
              </div>
              <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-600">
                Completion rate {completionRate}%
              </span>
            </div>

            <div className="mt-5 space-y-3">
              {loading ? (
                <p className="text-sm text-slate-500">Memuat laporan...</p>
              ) : report.dailySales.length === 0 ? (
                <p className="text-sm text-slate-500">Belum ada penjualan pada periode ini.</p>
              ) : (
                report.dailySales.map((item) => (
                  <div key={item.date} className="grid gap-2 sm:grid-cols-[120px_1fr_150px] sm:items-center">
                    <p className="text-xs font-medium text-slate-500">{new Date(item.date).toLocaleDateString("id-ID")}</p>
                    <div className="h-3 overflow-hidden rounded-full bg-slate-100">
                      <div
                        className="h-full rounded-full bg-indigo-600"
                        style={{ width: `${Math.max(4, Math.round((item.revenue / maxDailyRevenue) * 100))}%` }}
                      />
                    </div>
                    <p className="text-xs font-semibold text-slate-700">
                      Rp {item.revenue.toLocaleString("id-ID")} - {item.orderCount} order
                    </p>
                  </div>
                ))
              )}
            </div>
          </section>

          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <h2 className="text-base font-semibold text-slate-900">Status Order</h2>
            <div className="mt-4 space-y-3">
              {report.orderStatus.length === 0 ? (
                <p className="text-sm text-slate-500">Belum ada order.</p>
              ) : (
                report.orderStatus.map((item) => (
                  <div key={item.status} className="flex items-center justify-between rounded-xl bg-slate-50 px-3 py-2">
                    <span className="text-sm text-slate-700">{formatStatus(item.status)}</span>
                    <span className="text-sm font-semibold text-slate-900">{item.total}</span>
                  </div>
                ))
              )}
            </div>

            <h2 className="mt-6 text-base font-semibold text-slate-900">Status Pembayaran</h2>
            <div className="mt-4 space-y-3">
              {report.paymentStatus.length === 0 ? (
                <p className="text-sm text-slate-500">Belum ada pembayaran.</p>
              ) : (
                report.paymentStatus.map((item) => (
                  <div key={item.status} className="flex items-center justify-between rounded-xl bg-slate-50 px-3 py-2">
                    <span className="text-sm text-slate-700">{formatPaymentStatus(item.status)}</span>
                    <span className="text-sm font-semibold text-slate-900">{item.total}</span>
                  </div>
                ))
              )}
            </div>
          </section>
        </div>

        <div className="mt-6 grid gap-6 lg:grid-cols-2">
          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <h2 className="text-base font-semibold text-slate-900">Produk Terlaris</h2>
            <div className="mt-4 space-y-3">
              {report.topProducts.length === 0 ? (
                <p className="text-sm text-slate-500">Belum ada produk terjual pada periode ini.</p>
              ) : (
                report.topProducts.map((product, idx) => (
                  <div key={`${product.productId}-${product.name}`} className="flex items-center justify-between gap-4 rounded-xl bg-slate-50 px-3 py-3">
                    <div>
                      <p className="text-sm font-semibold text-slate-900">
                        {idx + 1}. {product.name}
                      </p>
                      <p className="mt-1 text-xs text-slate-500">{product.qtySold} item terjual</p>
                    </div>
                    <p className="text-sm font-semibold text-slate-900">Rp {product.revenue.toLocaleString("id-ID")}</p>
                  </div>
                ))
              )}
            </div>
          </section>

          <section className="rounded-2xl border border-amber-200 bg-amber-50 p-5 shadow-sm">
            <h2 className="text-base font-semibold text-amber-900">Stok Menipis</h2>
            <div className="mt-4 space-y-3">
              {report.lowStock.length === 0 ? (
                <p className="text-sm text-amber-700">Semua stok varian masih aman.</p>
              ) : (
                report.lowStock.map((item) => (
                  <div key={`${item.productId}-${item.variantLabel}`} className="rounded-xl border border-amber-200 bg-white px-3 py-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <p className="text-sm font-semibold text-slate-900">{item.productName}</p>
                        <p className="mt-1 text-xs text-slate-500">{item.category} - {item.variantLabel}</p>
                      </div>
                      <span className="rounded-full bg-rose-50 px-3 py-1 text-xs font-semibold text-rose-700">
                        {item.stock} / batas {item.threshold}
                      </span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
