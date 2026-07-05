"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";

type OrderStatus = "pending" | "paid" | "processing" | "shipped" | "completed" | "cancelled";
type PaymentStatus = "unpaid" | "needs_review" | "verified" | "rejected" | "cod";
type ShippingMethod = "delivery" | "pickup";
type ShippingStatus =
  | "not_shipped"
  | "ready_to_ship"
  | "shipped"
  | "delivered"
  | "pickup_pending"
  | "ready_for_pickup"
  | "picked_up"
  | "cancelled";

type OrderItem = {
  productId: number;
  name: string;
  price: number;
  image: string;
  size: string;
  color: string;
  qty: number;
};

type Order = {
  id: number;
  userId: number;
  customerName: string;
  customerPhone: string;
  customerEmail: string;
  shippingAddress: string;
  shippingMethod: ShippingMethod;
  shippingCarrier: string;
  shippingTrackingNumber: string;
  shippingStatus: ShippingStatus;
  shippingNotes: string;
  shippedAt: string | null;
  deliveredAt: string | null;
  paymentMethod: string;
  paymentProvider: string;
  paymentStatus: PaymentStatus;
  paymentAiScore: number;
  paymentAiResult: string;
  paymentReference: string;
  paymentPaidAmount: number;
  paymentProofUrl: string;
  paymentNotes: string;
  paymentVerifiedAt: string | null;
  subtotal: number;
  shippingFee: number;
  total: number;
  status: OrderStatus;
  createdAt: string;
  items: OrderItem[];
};

type ShippingFormState = {
  shippingCarrier: string;
  shippingTrackingNumber: string;
  shippingStatus: ShippingStatus;
  shippingNotes: string;
};

const paymentStatusOptions: Array<{ value: PaymentStatus; label: string }> = [
  { value: "unpaid", label: "Belum Bayar" },
  { value: "needs_review", label: "Perlu Dicek" },
  { value: "verified", label: "Terverifikasi" },
  { value: "rejected", label: "Ditolak" },
  { value: "cod", label: "COD" },
];

const statusOptions: OrderStatus[] = ["pending", "paid", "processing", "shipped", "completed", "cancelled"];

const shippingStatusOptions: Array<{ value: ShippingStatus; label: string }> = [
  { value: "not_shipped", label: "Belum Dikirim" },
  { value: "ready_to_ship", label: "Siap Dikirim" },
  { value: "shipped", label: "Dalam Pengiriman" },
  { value: "delivered", label: "Terkirim" },
  { value: "pickup_pending", label: "Pickup Pending" },
  { value: "ready_for_pickup", label: "Siap Diambil" },
  { value: "picked_up", label: "Sudah Diambil" },
  { value: "cancelled", label: "Dibatalkan" },
];

const carrierOptions = [
  "Kurir BLESSTORE",
  "Kurir BLESSTORE - Kecamatan Toba",
  "Ambil di Toko",
];

const statusBadgeClass = (status: OrderStatus) => {
  if (status === "completed") return "bg-emerald-100 text-emerald-700 border-emerald-200";
  if (status === "shipped") return "bg-sky-100 text-sky-700 border-sky-200";
  if (status === "processing") return "bg-indigo-100 text-indigo-700 border-indigo-200";
  if (status === "paid") return "bg-violet-100 text-violet-700 border-violet-200";
  if (status === "cancelled") return "bg-rose-100 text-rose-700 border-rose-200";
  return "bg-amber-100 text-amber-700 border-amber-200";
};

const formatStatus = (status: string) =>
  status === "pending"
    ? "Pending"
    : status === "paid"
      ? "Paid"
      : status === "processing"
        ? "Processing"
        : status === "shipped"
          ? "Shipped"
          : status === "completed"
            ? "Completed"
            : "Cancelled";

const formatPaymentStatus = (status: PaymentStatus) =>
  status === "unpaid"
    ? "Belum Bayar"
    : status === "needs_review"
      ? "Perlu Dicek"
      : status === "verified"
        ? "Terverifikasi"
        : status === "rejected"
          ? "Ditolak"
          : "COD";

const formatShippingStatus = (status: ShippingStatus) =>
  shippingStatusOptions.find((item) => item.value === status)?.label || status;

const formatShippingMethod = (method: ShippingMethod) => (method === "pickup" ? "Ambil di Toko" : "Kurir BLESSTORE");

const paymentBadgeClass = (status: PaymentStatus) => {
  if (status === "verified" || status === "cod") return "bg-emerald-100 text-emerald-700 border-emerald-200";
  if (status === "needs_review") return "bg-amber-100 text-amber-700 border-amber-200";
  if (status === "rejected") return "bg-rose-100 text-rose-700 border-rose-200";
  return "bg-slate-100 text-slate-700 border-slate-200";
};

const shippingBadgeClass = (status: ShippingStatus) => {
  if (status === "delivered" || status === "picked_up") return "bg-emerald-100 text-emerald-700 border-emerald-200";
  if (status === "shipped") return "bg-sky-100 text-sky-700 border-sky-200";
  if (status === "ready_to_ship" || status === "ready_for_pickup") return "bg-indigo-100 text-indigo-700 border-indigo-200";
  if (status === "cancelled") return "bg-rose-100 text-rose-700 border-rose-200";
  return "bg-amber-100 text-amber-700 border-amber-200";
};

type AdminOrdersPageProps = {
  embedded?: boolean;
  initialStatusFilter?: "all" | OrderStatus;
};

export default function AdminOrdersPage({ embedded = false, initialStatusFilter = "all" }: AdminOrdersPageProps = {}) {
  const [allowed, setAllowed] = useState(false);
  const [loading, setLoading] = useState(true);
  const [savingOrderId, setSavingOrderId] = useState<number | null>(null);
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);
  const [orders, setOrders] = useState<Order[]>([]);
  const [statusFilter, setStatusFilter] = useState<"all" | OrderStatus>("all");
  const [paymentStatusFilter, setPaymentStatusFilter] = useState<"all" | PaymentStatus>("all");
  const [shippingStatusFilter, setShippingStatusFilter] = useState<"all" | ShippingStatus>("all");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [expandedOrderIds, setExpandedOrderIds] = useState<number[]>([]);
  const [shippingForms, setShippingForms] = useState<Record<number, ShippingFormState>>({});

  useEffect(() => {
    setStatusFilter(initialStatusFilter);
    setPage(1);
  }, [initialStatusFilter]);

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

  const loadOrders = useCallback(async () => {
    try {
      setLoading(true);
      setMessage(null);
      const params = new URLSearchParams();
      if (statusFilter !== "all") params.set("status", statusFilter);
      if (paymentStatusFilter !== "all") params.set("paymentStatus", paymentStatusFilter);
      if (shippingStatusFilter !== "all") params.set("shippingStatus", shippingStatusFilter);
      if (search.trim()) params.set("q", search.trim());
      params.set("page", String(page));
      params.set("pageSize", String(pageSize));

      const res = await fetch(`/api/admin/orders?${params.toString()}`, { cache: "no-store" });
      const data = (await res.json()) as {
        ok: boolean;
        message?: string;
        data: Order[];
        pagination?: { page: number; pageSize: number; total: number; totalPages: number };
      };
      if (!res.ok || !data.ok) throw new Error(data.message || "Gagal memuat pesanan");
      const rows = data.data || [];
      setOrders(rows);
      setTotal(data.pagination?.total || 0);
      setTotalPages(data.pagination?.totalPages || 1);
      setShippingForms((prev) => {
        const next = { ...prev };
        for (const order of rows) {
          next[order.id] = {
            shippingCarrier: order.shippingCarrier || (order.shippingMethod === "pickup" ? "Ambil di Toko" : "Kurir BLESSTORE"),
            shippingTrackingNumber: order.shippingTrackingNumber || "",
            shippingStatus: order.shippingStatus || (order.shippingMethod === "pickup" ? "pickup_pending" : "not_shipped"),
            shippingNotes: order.shippingNotes || "",
          };
        }
        return next;
      });
    } catch (err) {
      setMessage({ type: "error", text: err instanceof Error ? err.message : "Gagal memuat pesanan" });
    } finally {
      setLoading(false);
    }
  }, [page, pageSize, paymentStatusFilter, search, shippingStatusFilter, statusFilter]);

  useEffect(() => {
    if (!allowed) return;
    void loadOrders();
  }, [allowed, loadOrders]);

  useEffect(() => {
    setPage(1);
  }, [search, statusFilter, paymentStatusFilter, shippingStatusFilter, pageSize]);

  const summary = useMemo(() => {
    const total = orders.length;
    const pending = orders.filter((o) => o.status === "pending").length;
    const processing = orders.filter((o) => o.status === "processing").length;
    const needsReview = orders.filter((o) => o.paymentStatus === "needs_review").length;
    const shippingReady = orders.filter((o) => o.shippingStatus === "ready_to_ship" || o.shippingStatus === "ready_for_pickup").length;
    const revenue = orders.reduce((acc, o) => acc + o.total, 0);
    return { total, pending, processing, needsReview, shippingReady, revenue };
  }, [orders]);

  const toggleExpand = (id: number) => {
    setExpandedOrderIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const updateOrderStatus = async (id: number, patch: { status?: OrderStatus; paymentStatus?: PaymentStatus; shippingStatus?: ShippingStatus }) => {
    const prev = orders;
    setSavingOrderId(id);
    setOrders((curr) =>
      curr.map((o) =>
        o.id === id
          ? {
              ...o,
              ...(patch.status ? { status: patch.status } : {}),
              ...(patch.paymentStatus ? { paymentStatus: patch.paymentStatus } : {}),
              ...(patch.shippingStatus ? { shippingStatus: patch.shippingStatus } : {}),
            }
          : o
      )
    );
    try {
      const res = await fetch("/api/admin/orders", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, ...patch }),
      });
      const data = (await res.json()) as { ok: boolean; message?: string };
      if (!res.ok || !data.ok) throw new Error(data.message || "Gagal update status");
      setMessage({ type: "success", text: "Status pesanan berhasil diperbarui" });
    } catch (err) {
      setOrders(prev);
      setMessage({ type: "error", text: err instanceof Error ? err.message : "Gagal update status" });
    } finally {
      setSavingOrderId(null);
    }
  };

  const updateShippingForm = (orderId: number, patch: Partial<ShippingFormState>) => {
    const emptyShippingForm: ShippingFormState = {
      shippingCarrier: "",
      shippingTrackingNumber: "",
      shippingStatus: "not_shipped",
      shippingNotes: "",
    };

    setShippingForms((prev) => ({
      ...prev,
      [orderId]: { ...emptyShippingForm, ...(prev[orderId] || {}), ...patch },
    }));
  };

  const saveShipping = async (order: Order) => {
    const form = shippingForms[order.id];
    if (!form) return;

    if (order.shippingMethod === "delivery") {
      if (!form.shippingCarrier.trim()) {
        setMessage({ type: "error", text: `Pilih metode/petugas pengantaran untuk order #${order.id}` });
        return;
      }
    }

    setSavingOrderId(order.id);
    setMessage(null);
    try {
      const res = await fetch("/api/admin/orders", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: order.id,
          shippingCarrier: form.shippingCarrier.trim(),
          shippingTrackingNumber: form.shippingTrackingNumber.trim(),
          shippingStatus: form.shippingStatus,
          shippingNotes: form.shippingNotes.trim(),
        }),
      });
      const data = (await res.json()) as { ok: boolean; message?: string };
      if (!res.ok || !data.ok) throw new Error(data.message || "Gagal simpan pengiriman");
      await loadOrders();
      setMessage({ type: "success", text: "Pengiriman pesanan berhasil diperbarui" });
    } catch (err) {
      setMessage({ type: "error", text: err instanceof Error ? err.message : "Gagal simpan pengiriman" });
    } finally {
      setSavingOrderId(null);
    }
  };

  const exportCsv = () => {
    const params = new URLSearchParams();
    if (statusFilter !== "all") params.set("status", statusFilter);
    if (paymentStatusFilter !== "all") params.set("paymentStatus", paymentStatusFilter);
    if (shippingStatusFilter !== "all") params.set("shippingStatus", shippingStatusFilter);
    if (search.trim()) params.set("q", search.trim());
    params.set("export", "csv");
    window.location.href = `/api/admin/orders?${params.toString()}`;
  };

  const renderQuickActions = (order: Order) => {
    const actions: Array<{ label: string; next: OrderStatus; show: boolean }> = [
      { label: "Mark Paid", next: "paid", show: order.status === "pending" },
      { label: "Process", next: "processing", show: order.status === "pending" || order.status === "paid" },
      { label: "Mark Shipped", next: "shipped", show: order.status === "processing" || order.status === "paid" },
      { label: "Complete", next: "completed", show: order.status === "shipped" },
      { label: "Cancel", next: "cancelled", show: order.status !== "completed" && order.status !== "cancelled" },
    ];

    return actions
      .filter((action) => action.show)
      .map((action) => (
        <button
          key={`${order.id}-${action.next}`}
          type="button"
          onClick={() => void updateOrderStatus(order.id, { status: action.next })}
          disabled={savingOrderId === order.id}
          className="rounded-lg border border-slate-200 px-2 py-1 text-[11px] font-semibold uppercase tracking-wide text-slate-600 disabled:opacity-50"
        >
          {action.label}
        </button>
      ));
  };

  const confirmPayment = (order: Order) => {
    void updateOrderStatus(order.id, {
      paymentStatus: "verified",
      shippingStatus: order.shippingMethod === "pickup" ? "ready_for_pickup" : "ready_to_ship",
    });
  };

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
            <h1 className="text-2xl font-semibold text-slate-900">Manajemen Pesanan</h1>
            <p className="mt-2 text-sm text-slate-500">
              Lihat pesanan masuk, cek pembayaran, update status order, dan kelola pengiriman dalam satu halaman.
            </p>
          </div>
          <button
            type="button"
            onClick={exportCsv}
            className="rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold uppercase tracking-widest text-white"
          >
            Export CSV
          </button>
        </div>

        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-6">
          <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
            <p className="text-xs uppercase tracking-widest text-slate-400">Total Order</p>
            <p className="mt-2 text-xl font-semibold text-slate-900">{summary.total}</p>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
            <p className="text-xs uppercase tracking-widest text-slate-400">Pending</p>
            <p className="mt-2 text-xl font-semibold text-amber-600">{summary.pending}</p>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
            <p className="text-xs uppercase tracking-widest text-slate-400">Diproses</p>
            <p className="mt-2 text-xl font-semibold text-indigo-600">{summary.processing}</p>
          </div>
          <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4 shadow-sm">
            <p className="text-xs uppercase tracking-widest text-amber-700">Perlu Cek Bayar</p>
            <p className="mt-2 text-xl font-semibold text-amber-800">{summary.needsReview}</p>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
            <p className="text-xs uppercase tracking-widest text-slate-400">Siap Kirim/Ambil</p>
            <p className="mt-2 text-xl font-semibold text-sky-600">{summary.shippingReady}</p>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
            <p className="text-xs uppercase tracking-widest text-slate-400">Omzet</p>
            <p className="mt-2 text-xl font-semibold text-emerald-600">Rp {summary.revenue.toLocaleString("id-ID")}</p>
          </div>
        </div>

        <div className="mt-5 flex flex-wrap items-center gap-3">
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari ID, nama, email, atau telepon"
            className="w-72 rounded-xl border border-slate-200 px-4 py-2 text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as "all" | OrderStatus)}
            className="rounded-xl border border-slate-200 px-4 py-2 text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          >
            <option value="all">Semua Status</option>
            {statusOptions.map((status) => (
              <option key={status} value={status}>
                {formatStatus(status)}
              </option>
            ))}
          </select>
          <select
            value={paymentStatusFilter}
            onChange={(e) => setPaymentStatusFilter(e.target.value as "all" | PaymentStatus)}
            className="rounded-xl border border-slate-200 px-4 py-2 text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          >
            <option value="all">Semua Pembayaran</option>
            {paymentStatusOptions.map((status) => (
              <option key={status.value} value={status.value}>
                {status.label}
              </option>
            ))}
          </select>
          <select
            value={shippingStatusFilter}
            onChange={(e) => setShippingStatusFilter(e.target.value as "all" | ShippingStatus)}
            className="rounded-xl border border-slate-200 px-4 py-2 text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          >
            <option value="all">Semua Pengiriman</option>
            {shippingStatusOptions.map((status) => (
              <option key={status.value} value={status.value}>
                {status.label}
              </option>
            ))}
          </select>
          <select
            value={pageSize}
            onChange={(e) => setPageSize(Number(e.target.value))}
            className="rounded-xl border border-slate-200 px-4 py-2 text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          >
            <option value={10}>10 / halaman</option>
            <option value={20}>20 / halaman</option>
            <option value={50}>50 / halaman</option>
          </select>
          <button
            type="button"
            onClick={() => void loadOrders()}
            className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold uppercase tracking-widest text-slate-600"
          >
            Refresh
          </button>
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

        <div className="mt-6 space-y-4">
          {loading ? (
            <div className="rounded-xl border border-slate-200 bg-white p-4 text-sm text-slate-500">Memuat pesanan...</div>
          ) : orders.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-200 bg-white p-4 text-sm text-slate-500">
              Belum ada pesanan.
            </div>
          ) : (
            orders.map((order) => {
              const expanded = expandedOrderIds.includes(order.id);
              const shippingForm = shippingForms[order.id];
              return (
                <article key={order.id} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div>
                      <p className="text-xs uppercase tracking-widest text-slate-400">Order #{order.id}</p>
                      <h2 className="mt-1 text-lg font-semibold text-slate-900">{order.customerName}</h2>
                      <p className="mt-1 text-sm text-slate-500">{order.customerEmail} • {order.customerPhone}</p>
                      <p className="mt-1 text-xs text-slate-400">{new Date(order.createdAt).toLocaleString("id-ID")}</p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <span className={`rounded-full border px-3 py-1 text-xs font-semibold ${statusBadgeClass(order.status)}`}>
                        {formatStatus(order.status)}
                      </span>
                      <span className={`rounded-full border px-3 py-1 text-xs font-semibold ${paymentBadgeClass(order.paymentStatus)}`}>
                        {formatPaymentStatus(order.paymentStatus)}
                      </span>
                      <span className={`rounded-full border px-3 py-1 text-xs font-semibold ${shippingBadgeClass(order.shippingStatus)}`}>
                        {formatShippingStatus(order.shippingStatus)}
                      </span>
                      <select
                        value={order.status}
                        onChange={(e) => void updateOrderStatus(order.id, { status: e.target.value as OrderStatus })}
                        disabled={savingOrderId === order.id}
                        className="rounded-lg border border-slate-200 px-2 py-1 text-xs text-slate-700"
                      >
                        {statusOptions.map((status) => (
                          <option key={status} value={status}>
                            {formatStatus(status)}
                          </option>
                        ))}
                      </select>
                      <button
                        type="button"
                        onClick={() => toggleExpand(order.id)}
                        className="rounded-lg border border-slate-200 px-3 py-1 text-xs font-semibold uppercase tracking-widest text-slate-600"
                      >
                        {expanded ? "Tutup Detail" : "Lihat Detail"}
                      </button>
                      {renderQuickActions(order)}
                    </div>
                  </div>

                  <div className="mt-4 grid gap-3 sm:grid-cols-3">
                    <div className="rounded-xl bg-slate-50 p-3">
                      <p className="text-xs uppercase tracking-widest text-slate-400">Pembayaran</p>
                      <p className="mt-1 text-sm font-medium text-slate-700">
                        {order.paymentMethod}{order.paymentProvider ? ` (${order.paymentProvider})` : ""}
                      </p>
                      <p className="mt-1 text-xs text-slate-500">AI score: {order.paymentAiScore} - {formatPaymentStatus(order.paymentStatus)}</p>
                    </div>
                    <div className="rounded-xl bg-slate-50 p-3">
                      <p className="text-xs uppercase tracking-widest text-slate-400">Pengiriman</p>
                      <p className="mt-1 text-sm font-medium text-slate-700">{formatShippingMethod(order.shippingMethod)}</p>
                      <p className="mt-1 text-xs text-slate-500">{formatShippingStatus(order.shippingStatus)}</p>
                    </div>
                    <div className="rounded-xl bg-slate-50 p-3">
                      <p className="text-xs uppercase tracking-widest text-slate-400">Total</p>
                      <p className="mt-1 text-sm font-semibold text-slate-900">Rp {order.total.toLocaleString("id-ID")}</p>
                      <p className="mt-1 text-xs text-slate-500">
                        Subtotal Rp {order.subtotal.toLocaleString("id-ID")} + Ongkir Rp {order.shippingFee.toLocaleString("id-ID")}
                      </p>
                    </div>
                  </div>

                  <div className="mt-3 flex flex-wrap items-center gap-2">
                    <p className="text-xs uppercase tracking-widest text-slate-400">Payment Status</p>
                    <select
                      value={order.paymentStatus}
                      onChange={(e) => void updateOrderStatus(order.id, { paymentStatus: e.target.value as PaymentStatus })}
                      disabled={savingOrderId === order.id}
                      className="rounded-lg border border-slate-200 px-2 py-1 text-xs text-slate-700"
                    >
                      {paymentStatusOptions.map((status) => (
                        <option key={status.value} value={status.value}>
                          {status.label}
                        </option>
                      ))}
                    </select>
                    <span className="text-xs text-slate-500">
                      {order.paymentReference ? `Ref: ${order.paymentReference}` : "Belum ada referensi"}
                    </span>
                    {order.paymentStatus === "needs_review" ? (
                      <button
                        type="button"
                        onClick={() => confirmPayment(order)}
                        disabled={savingOrderId === order.id}
                        className="rounded-lg bg-emerald-600 px-3 py-1 text-xs font-semibold uppercase tracking-widest text-white disabled:opacity-50"
                      >
                        Konfirmasi Pembayaran
                      </button>
                    ) : null}
                  </div>

                  {expanded && (
                    <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50 p-4">
                      <p className="text-xs uppercase tracking-widest text-slate-400">Alamat Pengiriman</p>
                      <p className="mt-1 text-sm text-slate-700">{order.shippingAddress}</p>

                      {shippingForm ? (
                        <div className="mt-4 rounded-lg border border-slate-200 bg-white p-3">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <div>
                              <p className="text-xs uppercase tracking-widest text-slate-400">Update Pengiriman</p>
                              <p className="mt-1 text-xs text-slate-500">
                                Shipped: {order.shippedAt ? new Date(order.shippedAt).toLocaleString("id-ID") : "-"} - Delivered:{" "}
                                {order.deliveredAt ? new Date(order.deliveredAt).toLocaleString("id-ID") : "-"}
                              </p>
                            </div>
                            <button
                              type="button"
                              onClick={() => void saveShipping(order)}
                              disabled={savingOrderId === order.id}
                              className="rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold uppercase tracking-widest text-white disabled:opacity-50"
                            >
                              {savingOrderId === order.id ? "Menyimpan..." : "Simpan Kirim"}
                            </button>
                          </div>
                          <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                            <label className="text-xs uppercase tracking-widest text-slate-400">
                              Petugas / Metode Antar
                              <select
                                value={shippingForm.shippingCarrier}
                                onChange={(e) => updateShippingForm(order.id, { shippingCarrier: e.target.value })}
                                className="mt-2 w-full rounded-lg border border-slate-200 px-2 py-2 text-sm normal-case tracking-normal text-slate-700"
                              >
                                <option value="">Pilih metode antar</option>
                                {carrierOptions.map((carrier) => (
                                  <option key={carrier} value={carrier}>
                                    {carrier}
                                  </option>
                                ))}
                              </select>
                            </label>
                            <label className="text-xs uppercase tracking-widest text-slate-400">
                              Kode / Catatan Antar
                              <input
                                value={shippingForm.shippingTrackingNumber}
                                onChange={(e) => updateShippingForm(order.id, { shippingTrackingNumber: e.target.value })}
                                placeholder="Contoh: diantar sore / petugas Andi"
                                className="mt-2 w-full rounded-lg border border-slate-200 px-2 py-2 text-sm normal-case tracking-normal text-slate-700"
                              />
                            </label>
                            <label className="text-xs uppercase tracking-widest text-slate-400">
                              Status Kirim
                              <select
                                value={shippingForm.shippingStatus}
                                onChange={(e) => updateShippingForm(order.id, { shippingStatus: e.target.value as ShippingStatus })}
                                className="mt-2 w-full rounded-lg border border-slate-200 px-2 py-2 text-sm normal-case tracking-normal text-slate-700"
                              >
                                {shippingStatusOptions.map((status) => (
                                  <option key={status.value} value={status.value}>
                                    {status.label}
                                  </option>
                                ))}
                              </select>
                            </label>
                            <label className="text-xs uppercase tracking-widest text-slate-400">
                              Catatan
                              <input
                                value={shippingForm.shippingNotes}
                                onChange={(e) => updateShippingForm(order.id, { shippingNotes: e.target.value })}
                                placeholder="Opsional"
                                className="mt-2 w-full rounded-lg border border-slate-200 px-2 py-2 text-sm normal-case tracking-normal text-slate-700"
                              />
                            </label>
                          </div>
                        </div>
                      ) : null}

                      <p className="mt-4 text-xs uppercase tracking-widest text-slate-400">Item Pesanan</p>
                      <div className="mt-3 rounded-lg border border-slate-200 bg-white p-3">
                        <p className="text-xs text-slate-500">Payment AI Result: {order.paymentAiResult}</p>
                        <p className="mt-1 text-xs text-slate-500">
                          Paid Amount: Rp {order.paymentPaidAmount.toLocaleString("id-ID")}
                        </p>
                        {order.paymentProofUrl ? (
                          <a href={order.paymentProofUrl} target="_blank" rel="noreferrer" className="mt-1 inline-block text-xs text-indigo-600">
                            Lihat bukti pembayaran
                          </a>
                        ) : null}
                        {order.paymentNotes ? <p className="mt-1 text-xs text-slate-500">{order.paymentNotes}</p> : null}
                      </div>
                      <div className="mt-3 space-y-3">
                        {order.items.map((item, idx) => (
                          <div key={`${order.id}-${item.productId}-${idx}`} className="flex items-center justify-between gap-3 rounded-lg border border-slate-200 bg-white p-3">
                            <div className="flex items-center gap-3">
                              <div className="relative h-14 w-14 overflow-hidden rounded-md bg-slate-100">
                                {item.image ? (
                                  <Image src={item.image} alt={item.name} fill sizes="56px" className="object-cover" unoptimized />
                                ) : null}
                              </div>
                              <div>
                                <p className="text-sm font-semibold text-slate-800">{item.name}</p>
                                <p className="text-xs text-slate-500">
                                  {item.size ? `Size: ${item.size}` : "Size: -"} {item.color ? `| Color: ${item.color}` : ""}
                                </p>
                              </div>
                            </div>
                            <div className="text-right">
                              <p className="text-xs text-slate-500">x{item.qty}</p>
                              <p className="text-sm font-semibold text-slate-800">Rp {(item.price * item.qty).toLocaleString("id-ID")}</p>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </article>
              );
            })
          )}
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3">
          <p className="text-sm text-slate-500">
            Menampilkan halaman {page} dari {totalPages} • Total {total} order
          </p>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setPage((prev) => Math.max(1, prev - 1))}
              disabled={page <= 1}
              className="rounded-lg border border-slate-200 px-3 py-1 text-xs font-semibold uppercase tracking-widest text-slate-600 disabled:opacity-40"
            >
              Prev
            </button>
            <button
              type="button"
              onClick={() => setPage((prev) => Math.min(totalPages, prev + 1))}
              disabled={page >= totalPages}
              className="rounded-lg border border-slate-200 px-3 py-1 text-xs font-semibold uppercase tracking-widest text-slate-600 disabled:opacity-40"
            >
              Next
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
