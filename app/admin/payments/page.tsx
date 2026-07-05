"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import NextImage from "next/image";

type OrderStatus = "pending" | "paid" | "processing" | "shipped" | "completed" | "cancelled";
type PaymentStatus = "unpaid" | "needs_review" | "verified" | "rejected" | "cod";
type ShippingMethod = "delivery" | "pickup";
type ShippingStatus = "not_shipped" | "ready_to_ship" | "shipped" | "delivered" | "pickup_pending" | "ready_for_pickup" | "picked_up" | "cancelled";

type PaymentOrder = {
  id: number;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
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
  total: number;
  status: OrderStatus;
  createdAt: string;
};

type ShippingFormState = {
  shippingCarrier: string;
  shippingTrackingNumber: string;
  shippingStatus: ShippingStatus;
  shippingNotes: string;
};

type AdminPaymentConfig = {
  bankName: string;
  bankAccountNumber: string;
  bankAccountHolder: string;
  ewalletProvider: string;
  ewalletNumber: string;
  ewalletHolder: string;
  qrisLabel: string;
  qrisImageUrl: string;
};

const paymentStatusOptions: Array<{ value: "all" | PaymentStatus; label: string }> = [
  { value: "all", label: "Semua Status Bayar" },
  { value: "unpaid", label: "Belum Dibayar" },
  { value: "needs_review", label: "Butuh Review" },
  { value: "verified", label: "Terverifikasi" },
  { value: "rejected", label: "Ditolak" },
  { value: "cod", label: "COD" },
];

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

const paymentBadgeClass = (status: PaymentStatus) => {
  if (status === "verified") return "bg-emerald-100 text-emerald-700 border-emerald-200";
  if (status === "needs_review") return "bg-amber-100 text-amber-700 border-amber-200";
  if (status === "rejected") return "bg-rose-100 text-rose-700 border-rose-200";
  if (status === "cod") return "bg-sky-100 text-sky-700 border-sky-200";
  return "bg-slate-100 text-slate-700 border-slate-200";
};

const formatPaymentStatus = (status: PaymentStatus) =>
  status === "unpaid"
    ? "Unpaid"
    : status === "needs_review"
      ? "Needs Review"
      : status === "verified"
        ? "Verified"
        : status === "rejected"
          ? "Rejected"
          : "COD";

type AdminPaymentsPageProps = {
  embedded?: boolean;
};

export default function AdminPaymentsPage({ embedded = false }: AdminPaymentsPageProps = {}) {
  const [allowed, setAllowed] = useState(false);
  const [orders, setOrders] = useState<PaymentOrder[]>([]);
  const [shippingForms, setShippingForms] = useState<Record<number, ShippingFormState>>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [savingOrderId, setSavingOrderId] = useState<number | null>(null);
  const [search, setSearch] = useState("");
  const [paymentStatusFilter, setPaymentStatusFilter] = useState<"all" | PaymentStatus>("all");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [savingConfig, setSavingConfig] = useState(false);
  const [configSavedMsg, setConfigSavedMsg] = useState("");
  const [qrisUploading, setQrisUploading] = useState(false);
  const [paymentConfig, setPaymentConfig] = useState<AdminPaymentConfig>({
    bankName: "",
    bankAccountNumber: "",
    bankAccountHolder: "",
    ewalletProvider: "dana",
    ewalletNumber: "",
    ewalletHolder: "",
    qrisLabel: "",
    qrisImageUrl: "/payments/qris.png",
  });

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

  const loadConfig = useCallback(async () => {
    try {
      const res = await fetch("/api/admin/payment-config", { cache: "no-store" });
      const data = (await res.json()) as { ok: boolean; data?: AdminPaymentConfig; message?: string };
      if (!res.ok || !data.ok || !data.data) throw new Error(data.message || "Gagal memuat config pembayaran");
      setPaymentConfig(data.data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal memuat config pembayaran");
    }
  }, []);

  const loadPayments = useCallback(async () => {
    try {
      setLoading(true);
      setError("");
      const params = new URLSearchParams();
      params.set("page", String(page));
      params.set("pageSize", String(pageSize));
      if (search.trim()) params.set("q", search.trim());
      if (paymentStatusFilter !== "all") params.set("paymentStatus", paymentStatusFilter);
      if (dateFrom) params.set("dateFrom", dateFrom);
      if (dateTo) params.set("dateTo", dateTo);

      const res = await fetch(`/api/admin/orders?${params.toString()}`, { cache: "no-store" });
      const data = (await res.json()) as {
        ok: boolean;
        message?: string;
        data?: PaymentOrder[];
        pagination?: { total: number; totalPages: number };
      };
      if (!res.ok || !data.ok) throw new Error(data.message || "Gagal memuat data pembayaran");
      const rows = data.data || [];
      setOrders(rows);
      setTotal(data.pagination?.total || 0);
      setTotalPages(data.pagination?.totalPages || 1);
      setShippingForms((prev) => {
        const next = { ...prev };
        for (const order of rows) {
          if (next[order.id]) continue;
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
      setError(err instanceof Error ? err.message : "Gagal memuat data pembayaran");
    } finally {
      setLoading(false);
    }
  }, [dateFrom, dateTo, page, pageSize, paymentStatusFilter, search]);

  useEffect(() => {
    if (!allowed) return;
    void loadPayments();
    void loadConfig();
  }, [allowed, loadPayments, loadConfig]);

  useEffect(() => {
    setPage(1);
  }, [search, paymentStatusFilter, pageSize, dateFrom, dateTo]);

  const summary = useMemo(() => {
    const verified = orders.filter((o) => o.paymentStatus === "verified").length;
    const review = orders.filter((o) => o.paymentStatus === "needs_review").length;
    const unpaid = orders.filter((o) => o.paymentStatus === "unpaid").length;
    const paidAmount = orders
      .filter((o) => o.paymentStatus === "verified" || o.paymentStatus === "cod")
      .reduce((acc, o) => acc + Number(o.paymentPaidAmount || 0), 0);
    const inTransit = orders.filter((o) => o.shippingStatus === "shipped").length;
    const delivered = orders.filter((o) => o.shippingStatus === "delivered" || o.shippingStatus === "picked_up").length;
    return { verified, review, unpaid, paidAmount, inTransit, delivered };
  }, [orders]);

  const updatePaymentStatus = async (id: number, paymentStatus: PaymentStatus) => {
    const prev = orders;
    setSavingOrderId(id);
    setOrders((curr) => curr.map((o) => (o.id === id ? { ...o, paymentStatus } : o)));
    try {
      const res = await fetch("/api/admin/orders", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, paymentStatus }),
      });
      const data = (await res.json()) as { ok: boolean; message?: string };
      if (!res.ok || !data.ok) throw new Error(data.message || "Gagal update status pembayaran");
    } catch (err) {
      setOrders(prev);
      setError(err instanceof Error ? err.message : "Gagal update status pembayaran");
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

  const saveShipping = async (order: PaymentOrder) => {
    const form = shippingForms[order.id];
    if (!form) return;

    if (order.shippingMethod === "delivery" && !form.shippingCarrier.trim()) {
      setError(`Pilih metode/petugas pengantaran untuk order #${order.id}`);
      return;
    }

    setSavingOrderId(order.id);
    setError("");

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
      if (!res.ok || !data.ok) throw new Error(data.message || "Gagal simpan update pengiriman");
      await loadPayments();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal simpan update pengiriman");
    } finally {
      setSavingOrderId(null);
    }
  };

  const MAX_QRIS_IMAGE_BYTES = 800 * 1024;
  const MAX_QRIS_WIDTH = 1000;

  const compressQrisToDataUrl = (file: File) =>
    new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => {
        const img = new Image();
        img.onload = () => {
          try {
            const scale = Math.min(1, MAX_QRIS_WIDTH / img.width);
            const targetW = Math.round(img.width * scale);
            const targetH = Math.round(img.height * scale);
            const canvas = document.createElement("canvas");
            canvas.width = targetW;
            canvas.height = targetH;
            const ctx = canvas.getContext("2d");
            if (!ctx) throw new Error("Canvas tidak tersedia");
            ctx.drawImage(img, 0, 0, targetW, targetH);
            // PNG (lossless) supaya pola QRIS tetap tajam dan bisa discan.
            const dataUrl = canvas.toDataURL("image/png");
            resolve(dataUrl);
          } catch (err) {
            reject(err);
          }
        };
        img.onerror = () => reject(new Error("Gagal memuat gambar"));
        img.src = String(reader.result || "");
      };
      reader.onerror = (err) => reject(err);
      reader.readAsDataURL(file);
    });

  const onQrisUpload = async (file?: File | null) => {
    if (!file) return;
    setQrisUploading(true);
    setError("");
    try {
      const dataUrl = await compressQrisToDataUrl(file);
      const approxBytes = Math.floor((dataUrl.length * 3) / 4);
      if (approxBytes > MAX_QRIS_IMAGE_BYTES) {
        throw new Error("Ukuran gambar QRIS terlalu besar. Gunakan foto/scan yang lebih kecil.");
      }
      setPaymentConfig((prev) => ({ ...prev, qrisImageUrl: dataUrl }));
    } catch (err) {
      console.error("[admin/payments] qris image read error", err);
      setError(err instanceof Error ? err.message : "Gagal membaca file QRIS");
    } finally {
      setQrisUploading(false);
    }
  };

  const savePaymentConfig = async () => {
    try {
      setSavingConfig(true);
      setConfigSavedMsg("");
      setError("");
      const res = await fetch("/api/admin/payment-config", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(paymentConfig),
      });
      const data = (await res.json()) as { ok: boolean; message?: string };
      if (!res.ok || !data.ok) throw new Error(data.message || "Gagal menyimpan config pembayaran");
      setConfigSavedMsg("Konfigurasi pembayaran admin tersimpan.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal menyimpan config pembayaran");
    } finally {
      setSavingConfig(false);
    }
  };

  if (!allowed) return null;

  return (
    <div className={embedded ? "space-y-6" : "min-h-screen bg-slate-50 px-6 py-8"}>
      <div className={embedded ? "w-full" : "mx-auto max-w-6xl"}>
        {!embedded && (
          <Link href="/admin" className="text-xs font-semibold uppercase tracking-widest text-indigo-600">
            {"<-"} Kembali ke Dashboard
          </Link>
        )}
        <div className={embedded ? "" : "mt-4"}>
          <h1 className="text-2xl font-semibold text-slate-900">Manajemen Pembayaran</h1>
          <p className="mt-2 text-sm text-slate-500">
            Konfirmasi pembayaran, status transaksi, alamat konsumen, dan status pengiriman.
          </p>
        </div>

        <section className="mt-6 rounded-2xl border border-slate-200 bg-white p-5">
          <h2 className="text-sm font-semibold uppercase tracking-widest text-slate-500">Data Tujuan Pembayaran Admin</h2>
          <p className="mt-1 text-xs text-slate-400">
            AI checkout akan mencocokkan nomor tujuan dan nama penerima dari user dengan data ini.
          </p>
          <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            <input
              value={paymentConfig.bankName}
              onChange={(e) => setPaymentConfig((prev) => ({ ...prev, bankName: e.target.value }))}
              placeholder="Nama bank admin"
              className="rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-700"
            />
            <input
              value={paymentConfig.bankAccountNumber}
              onChange={(e) => setPaymentConfig((prev) => ({ ...prev, bankAccountNumber: e.target.value }))}
              placeholder="Nomor rekening admin"
              className="rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-700"
            />
            <input
              value={paymentConfig.bankAccountHolder}
              onChange={(e) => setPaymentConfig((prev) => ({ ...prev, bankAccountHolder: e.target.value }))}
              placeholder="Nama pemilik rekening"
              className="rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-700"
            />
            <select
              value={paymentConfig.ewalletProvider}
              onChange={(e) => setPaymentConfig((prev) => ({ ...prev, ewalletProvider: e.target.value }))}
              className="rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-700"
            >
              <option value="dana">DANA</option>
              <option value="ovo">OVO</option>
              <option value="gopay">GoPay</option>
              <option value="shopeepay">ShopeePay</option>
            </select>
            <input
              value={paymentConfig.ewalletNumber}
              onChange={(e) => setPaymentConfig((prev) => ({ ...prev, ewalletNumber: e.target.value }))}
              placeholder="Nomor e-wallet admin"
              className="rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-700"
            />
            <input
              value={paymentConfig.ewalletHolder}
              onChange={(e) => setPaymentConfig((prev) => ({ ...prev, ewalletHolder: e.target.value }))}
              placeholder="Nama akun e-wallet admin"
              className="rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-700"
            />
            <input
              value={paymentConfig.qrisLabel}
              onChange={(e) => setPaymentConfig((prev) => ({ ...prev, qrisLabel: e.target.value }))}
              placeholder="Label QRIS admin (nama merchant)"
              className="rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-700 lg:col-span-2"
            />
            <div className="flex items-center gap-3 lg:col-span-3">
              {paymentConfig.qrisImageUrl ? (
                <div className="h-20 w-20 shrink-0 overflow-hidden rounded-lg border border-slate-200 bg-white">
                  <NextImage
                    src={paymentConfig.qrisImageUrl}
                    alt="Preview QRIS"
                    width={80}
                    height={80}
                    className="h-full w-full object-contain"
                    unoptimized
                  />
                </div>
              ) : null}
              <div className="flex-1 space-y-2">
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => void onQrisUpload(e.target.files?.[0])}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs text-slate-600"
                />
                {qrisUploading ? <p className="text-xs text-slate-400">Memproses gambar QRIS...</p> : null}
                <input
                  value={paymentConfig.qrisImageUrl}
                  onChange={(e) => setPaymentConfig((prev) => ({ ...prev, qrisImageUrl: e.target.value }))}
                  placeholder="Atau isi URL barcode QRIS (contoh: /payments/qris.png)"
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-700"
                />
              </div>
            </div>
          </div>
          <div className="mt-4 flex items-center gap-3">
            <button
              type="button"
              onClick={() => void savePaymentConfig()}
              disabled={savingConfig}
              className="rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold uppercase tracking-widest text-white disabled:opacity-50"
            >
              {savingConfig ? "Menyimpan..." : "Simpan Data Tujuan"}
            </button>
            {configSavedMsg ? <p className="text-xs text-emerald-600">{configSavedMsg}</p> : null}
          </div>
        </section>

        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-xl border border-slate-200 bg-white p-4">
            <p className="text-xs uppercase tracking-widest text-slate-400">Terverifikasi</p>
            <p className="mt-2 text-xl font-semibold text-emerald-600">{summary.verified}</p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white p-4">
            <p className="text-xs uppercase tracking-widest text-slate-400">Perlu Review</p>
            <p className="mt-2 text-xl font-semibold text-amber-600">{summary.review}</p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white p-4">
            <p className="text-xs uppercase tracking-widest text-slate-400">Belum Bayar</p>
            <p className="mt-2 text-xl font-semibold text-slate-700">{summary.unpaid}</p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white p-4">
            <p className="text-xs uppercase tracking-widest text-slate-400">Nominal Tercatat</p>
            <p className="mt-2 text-xl font-semibold text-indigo-600">Rp {summary.paidAmount.toLocaleString("id-ID")}</p>
          </div>
        </div>

        <div className="mt-5 flex flex-wrap items-center gap-3">
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari ID order, nama, email, telepon"
            className="w-72 rounded-xl border border-slate-200 px-4 py-2 text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
          <select
            value={paymentStatusFilter}
            onChange={(e) => setPaymentStatusFilter(e.target.value as "all" | PaymentStatus)}
            className="rounded-xl border border-slate-200 px-4 py-2 text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          >
            {paymentStatusOptions.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
          <input
            type="date"
            value={dateFrom}
            onChange={(e) => setDateFrom(e.target.value)}
            className="rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
          <input
            type="date"
            value={dateTo}
            onChange={(e) => setDateTo(e.target.value)}
            className="rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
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
            onClick={() => {
              setDateFrom("");
              setDateTo("");
            }}
            className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold uppercase tracking-widest text-slate-600"
          >
            Reset Tanggal
          </button>
          <button
            type="button"
            onClick={() => void loadPayments()}
            className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold uppercase tracking-widest text-slate-600"
          >
            Refresh
          </button>
        </div>

        {!!error && (
          <div className="mt-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-2 text-sm text-rose-600">
            {error}
          </div>
        )}

        <div className="mt-6 space-y-4">
          {loading ? (
            <div className="rounded-xl border border-slate-200 bg-white p-4 text-sm text-slate-500">Memuat pembayaran...</div>
          ) : orders.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-200 bg-white p-4 text-sm text-slate-500">
              Belum ada transaksi pembayaran.
            </div>
          ) : (
            orders.map((order) => {
              const shippingForm = shippingForms[order.id] || {
                shippingCarrier: order.shippingCarrier || (order.shippingMethod === "pickup" ? "Ambil di Toko" : "Kurir BLESSTORE"),
                shippingTrackingNumber: order.shippingTrackingNumber || "",
                shippingStatus: order.shippingStatus || (order.shippingMethod === "pickup" ? "pickup_pending" : "not_shipped"),
                shippingNotes: order.shippingNotes || "",
              };

              return (
              <article key={order.id} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <p className="text-xs uppercase tracking-widest text-slate-400">Order #{order.id}</p>
                    <h2 className="mt-1 text-base font-semibold text-slate-900">{order.customerName}</h2>
                    <p className="mt-1 text-sm text-slate-500">{order.customerEmail} - {order.customerPhone}</p>
                    <p className="mt-1 text-xs text-slate-400">{new Date(order.createdAt).toLocaleString("id-ID")}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs uppercase tracking-widest text-slate-400">Total Order</p>
                    <p className="mt-1 text-base font-semibold text-slate-900">Rp {order.total.toLocaleString("id-ID")}</p>
                    <p className="mt-1 text-xs text-slate-500">Order status: {order.status}</p>
                  </div>
                </div>

                <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                  <div className="rounded-xl bg-slate-50 p-3">
                    <p className="text-xs uppercase tracking-widest text-slate-400">Metode</p>
                    <p className="mt-1 text-sm font-medium text-slate-700">
                      {order.shippingMethod === "pickup" ? "Ambil di toko" : "Kurir BLESSTORE"} •{" "}
                      {order.paymentMethod}
                      {order.paymentProvider ? ` (${order.paymentProvider})` : ""}
                    </p>
                  </div>
                  <div className="rounded-xl bg-slate-50 p-3">
                    <p className="text-xs uppercase tracking-widest text-slate-400">Nominal Dibayar</p>
                    <p className="mt-1 text-sm font-medium text-slate-700">Rp {Number(order.paymentPaidAmount || 0).toLocaleString("id-ID")}</p>
                  </div>
                  <div className="rounded-xl bg-slate-50 p-3">
                    <p className="text-xs uppercase tracking-widest text-slate-400">Referensi</p>
                    <p className="mt-1 truncate text-sm font-medium text-slate-700">{order.paymentReference || "-"}</p>
                  </div>
                  <div className="rounded-xl bg-slate-50 p-3">
                    <p className="text-xs uppercase tracking-widest text-slate-400">Skor AI</p>
                    <p className="mt-1 text-sm font-medium text-slate-700">{order.paymentAiScore} ({order.paymentAiResult || "unknown"})</p>
                  </div>
                </div>

                <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50 p-4">
                  <div className="grid gap-3 lg:grid-cols-[1.2fr_2fr]">
                    <div>
                      <p className="text-xs uppercase tracking-widest text-slate-400">Alamat Konsumen</p>
                      <p className="mt-2 text-sm text-slate-700">
                        {order.shippingAddress || (order.shippingMethod === "pickup" ? "Ambil di toko" : "-")}
                      </p>
                      <p className="mt-2 text-xs text-slate-500">
                        {order.shippingMethod === "pickup" ? "Ambil di Toko" : "Kurir BLESSTORE"} - status: {shippingForm.shippingStatus}
                      </p>
                    </div>

                    <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
                      <label className="text-xs uppercase tracking-widest text-slate-400">
                        Petugas / Metode
                        <select
                          value={shippingForm.shippingCarrier}
                          onChange={(e) => updateShippingForm(order.id, { shippingCarrier: e.target.value })}
                          className="mt-2 w-full rounded-lg border border-slate-200 bg-white px-2 py-2 text-sm normal-case tracking-normal text-slate-700"
                        >
                          <option value="">Pilih metode</option>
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
                          placeholder="Contoh: petugas Andi"
                          className="mt-2 w-full rounded-lg border border-slate-200 bg-white px-2 py-2 text-sm normal-case tracking-normal text-slate-700"
                        />
                      </label>

                      <label className="text-xs uppercase tracking-widest text-slate-400">
                        Status Pengiriman
                        <select
                          value={shippingForm.shippingStatus}
                          onChange={(e) => updateShippingForm(order.id, { shippingStatus: e.target.value as ShippingStatus })}
                          className="mt-2 w-full rounded-lg border border-slate-200 bg-white px-2 py-2 text-sm normal-case tracking-normal text-slate-700"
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
                          className="mt-2 w-full rounded-lg border border-slate-200 bg-white px-2 py-2 text-sm normal-case tracking-normal text-slate-700"
                        />
                      </label>
                    </div>
                  </div>

                  <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                    <div className="text-xs text-slate-500">
                      <span>Dikirim: {order.shippedAt ? new Date(order.shippedAt).toLocaleString("id-ID") : "-"}</span>
                      <span className="mx-2">/</span>
                      <span>Selesai: {order.deliveredAt ? new Date(order.deliveredAt).toLocaleString("id-ID") : "-"}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => void saveShipping(order)}
                      disabled={savingOrderId === order.id}
                      className="rounded-lg bg-indigo-600 px-3 py-2 text-xs font-semibold uppercase tracking-wide text-white disabled:opacity-50"
                    >
                      {savingOrderId === order.id ? "Menyimpan..." : "Simpan Pengiriman"}
                    </button>
                  </div>
                </div>

                <div className="mt-4 flex flex-wrap items-center gap-2">
                  <span className={`rounded-full border px-3 py-1 text-xs font-semibold ${paymentBadgeClass(order.paymentStatus)}`}>
                    {formatPaymentStatus(order.paymentStatus)}
                  </span>
                  <select
                    value={order.paymentStatus}
                    onChange={(e) => void updatePaymentStatus(order.id, e.target.value as PaymentStatus)}
                    disabled={savingOrderId === order.id}
                    className="rounded-lg border border-slate-200 px-2 py-1 text-xs text-slate-700"
                  >
                    {paymentStatusOptions.filter((s) => s.value !== "all").map((status) => (
                      <option key={status.value} value={status.value}>
                        {status.label}
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    onClick={() => void updatePaymentStatus(order.id, "verified")}
                    disabled={savingOrderId === order.id}
                    className="rounded-lg border border-emerald-200 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-emerald-700 disabled:opacity-50"
                  >
                    Konfirmasi
                  </button>
                  <button
                    type="button"
                    onClick={() => void updatePaymentStatus(order.id, "needs_review")}
                    disabled={savingOrderId === order.id}
                    className="rounded-lg border border-amber-200 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-amber-700 disabled:opacity-50"
                  >
                    Review
                  </button>
                  <button
                    type="button"
                    onClick={() => void updatePaymentStatus(order.id, "rejected")}
                    disabled={savingOrderId === order.id}
                    className="rounded-lg border border-rose-200 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-rose-700 disabled:opacity-50"
                  >
                    Tolak
                  </button>
                  {order.paymentProofUrl ? (
                    <a
                      href={order.paymentProofUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="rounded-lg border border-slate-200 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-slate-600"
                    >
                      Lihat Bukti
                    </a>
                  ) : (
                    <span className="text-xs text-slate-400">Belum ada bukti pembayaran</span>
                  )}
                </div>

                {order.paymentNotes ? <p className="mt-3 text-xs text-slate-500">Catatan AI: {order.paymentNotes}</p> : null}
              </article>
              );
            })
          )}
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3">
          <p className="text-sm text-slate-500">Menampilkan halaman {page} dari {totalPages} - Total {total} transaksi</p>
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
