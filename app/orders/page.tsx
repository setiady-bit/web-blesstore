"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";

type OrderStatus = "pending" | "paid" | "processing" | "shipped" | "completed" | "cancelled";
type PaymentStatus = "unpaid" | "needs_review" | "verified" | "rejected" | "cod";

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
  status: OrderStatus;
  createdAt: string;
  total: number;
  shippingAddress: string;
  shippingMethod: "delivery" | "pickup";
  shippingCarrier: string;
  shippingTrackingNumber: string;
  shippingStatus: string;
  shippingNotes: string;
  shippedAt: string | null;
  deliveredAt: string | null;
  paymentMethod: string;
  paymentProvider: string;
  paymentStatus: PaymentStatus;
  paymentAiScore: number;
  paymentReference: string;
  paymentPaidAmount: number;
  paymentProofUrl: string;
  paymentNotes: string;
  items: OrderItem[];
};

type PaymentFormState = {
  paidAmount: string;
  reference: string;
  payerName: string;
  proofUrl: string;
  paymentProvider: string;
};

type OrderFilter = "processing" | "shipping" | "completed";

const statusToLabel = (status: OrderStatus) => {
  if (status === "shipped") return "Sedang dalam perjalanan";
  if (status === "completed") return "Pesanan selesai";
  if (status === "cancelled") return "Pesanan dibatalkan";
  return "Sedang diproses";
};

const statusStep = (status: OrderStatus) => {
  if (status === "cancelled") return 0;
  if (status === "completed") return 3;
  if (status === "shipped") return 2;
  return 1;
};

export default function OrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [activeFilter, setActiveFilter] = useState<OrderFilter>("processing");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [paymentForms, setPaymentForms] = useState<Record<number, PaymentFormState>>({});
  const [paymentFiles, setPaymentFiles] = useState<Record<number, File | null>>({});
  const [submittingPaymentId, setSubmittingPaymentId] = useState<number | null>(null);
  const [uploadingProofId, setUploadingProofId] = useState<number | null>(null);

  useEffect(() => {
    const loadOrders = async () => {
      try {
        setLoading(true);
        setError("");
        const res = await fetch("/api/orders", { cache: "no-store" });
        const data = (await res.json()) as { ok: boolean; message?: string; data?: Order[] };
        if (!res.ok || !data.ok) throw new Error(data.message || "Gagal memuat pesanan");
        setOrders(data.data || []);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Gagal memuat pesanan");
      } finally {
        setLoading(false);
      }
    };

    void loadOrders();
  }, []);

  useEffect(() => {
    setPaymentForms((prev) => {
      const next = { ...prev };
      for (const order of orders) {
        if (next[order.id]) continue;
        next[order.id] = {
          paidAmount: order.total > 0 ? String(order.total) : "",
          reference: order.paymentReference || "",
          payerName: "",
          proofUrl: order.paymentProofUrl || "",
          paymentProvider: order.paymentProvider || "",
        };
      }
      return next;
    });
  }, [orders]);

  const summary = useMemo(() => {
    return {
      proses: orders.filter((o) => statusStep(o.status) === 1).length,
      perjalanan: orders.filter((o) => statusStep(o.status) === 2).length,
      selesai: orders.filter((o) => statusStep(o.status) === 3).length,
    };
  }, [orders]);

  const filteredOrders = useMemo(() => {
    const targetStep = activeFilter === "completed" ? 3 : activeFilter === "shipping" ? 2 : 1;
    return orders.filter((order) => statusStep(order.status) === targetStep);
  }, [activeFilter, orders]);

  const filterTitle = {
    processing: "Pesanan sedang diproses",
    shipping: "Pesanan dalam pengiriman",
    completed: "Pesanan selesai",
  }[activeFilter];

  const filterEmptyText = {
    processing: "Belum ada pesanan yang sedang diproses.",
    shipping: "Belum ada pesanan yang masih dalam perjalanan.",
    completed: "Belum ada pesanan yang sudah selesai.",
  }[activeFilter];

  const paymentStatusLabel = (status: PaymentStatus) => {
    if (status === "verified") return "Terverifikasi";
    if (status === "needs_review") return "Menunggu Review";
    if (status === "rejected") return "Ditolak";
    if (status === "cod") return "Bayar di Tempat";
    return "Belum Dibayar";
  };

  const updatePaymentForm = (orderId: number, patch: Partial<PaymentFormState>) => {
    const emptyPaymentForm: PaymentFormState = {
      paidAmount: "",
      reference: "",
      payerName: "",
      proofUrl: "",
      paymentProvider: "",
    };

    setPaymentForms((prev) => ({
      ...prev,
      [orderId]: { ...emptyPaymentForm, ...(prev[orderId] || {}), ...patch },
    }));
  };

  const submitPayment = async (orderId: number) => {
    const form = paymentForms[orderId];
    if (!form) return;
    setSubmittingPaymentId(orderId);
    setError("");

    try {
      const res = await fetch(`/api/orders/${orderId}/payment`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          paidAmount: Number(form.paidAmount || 0),
          reference: form.reference,
          payerName: form.payerName,
          proofUrl: form.proofUrl,
          paymentProvider: form.paymentProvider,
        }),
      });
      const data = (await res.json()) as { ok: boolean; message?: string };
      if (!res.ok || !data.ok) throw new Error(data.message || "Konfirmasi pembayaran gagal");

      const refresh = await fetch("/api/orders", { cache: "no-store" });
      const refreshed = (await refresh.json()) as { ok: boolean; message?: string; data?: Order[] };
      if (!refresh.ok || !refreshed.ok) throw new Error(refreshed.message || "Gagal memuat ulang order");
      setOrders(refreshed.data || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Konfirmasi pembayaran gagal");
    } finally {
      setSubmittingPaymentId(null);
    }
  };

  const uploadPaymentProof = async (orderId: number) => {
    const file = paymentFiles[orderId];
    if (!file) return;
    setUploadingProofId(orderId);
    setError("");
    try {
      const formData = new FormData();
      formData.append("file", file);
      const res = await fetch("/api/uploads/payment-proof", {
        method: "POST",
        body: formData,
      });
      const data = (await res.json()) as { ok: boolean; message?: string; data?: { url?: string } };
      if (!res.ok || !data.ok || !data.data?.url) {
        throw new Error(data.message || "Upload bukti pembayaran gagal");
      }
      updatePaymentForm(orderId, { proofUrl: data.data.url });
      setPaymentFiles((prev) => ({ ...prev, [orderId]: null }));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload bukti pembayaran gagal");
    } finally {
      setUploadingProofId(null);
    }
  };

  return (
    <main className="mx-auto min-h-screen max-w-6xl px-5 pt-32 pb-16">
      <div className="mb-6">
        <p className="text-xs uppercase tracking-[0.2em] text-[var(--bles-accent)]">Pesanan Saya</p>
        <h1 className="mt-2 text-3xl font-semibold text-[var(--bles-text)]">Status Produk</h1>
        <p className="mt-2 text-sm text-[var(--bles-text-muted)]">
          Pantau status produk kamu: sedang diproses, sedang dalam perjalanan, atau pesanan selesai.
        </p>
      </div>

      <div className="mb-6 grid gap-3 sm:grid-cols-3" role="tablist" aria-label="Filter status pesanan">
        <button
          type="button"
          onClick={() => setActiveFilter("processing")}
          aria-pressed={activeFilter === "processing"}
          className={`rounded-2xl border p-4 text-left transition ${
            activeFilter === "processing"
              ? "border-[var(--bles-accent)] bg-[var(--bles-surface-2)] shadow-[0_0_0_1px_var(--bles-accent)]"
              : "border-[var(--bles-border)] bg-[var(--bles-surface-1)] hover:border-[var(--bles-accent)]"
          }`}
        >
          <p className="text-xs uppercase tracking-[0.16em] text-[var(--bles-text-muted)]">Sedang Diproses</p>
          <p className="mt-2 text-2xl font-semibold text-[var(--bles-text)]">{summary.proses}</p>
        </button>
        <button
          type="button"
          onClick={() => setActiveFilter("shipping")}
          aria-pressed={activeFilter === "shipping"}
          className={`rounded-2xl border p-4 text-left transition ${
            activeFilter === "shipping"
              ? "border-[var(--bles-accent)] bg-[var(--bles-surface-2)] shadow-[0_0_0_1px_var(--bles-accent)]"
              : "border-[var(--bles-border)] bg-[var(--bles-surface-1)] hover:border-[var(--bles-accent)]"
          }`}
        >
          <p className="text-xs uppercase tracking-[0.16em] text-[var(--bles-text-muted)]">Dalam Perjalanan</p>
          <p className="mt-2 text-2xl font-semibold text-[var(--bles-text)]">{summary.perjalanan}</p>
        </button>
        <button
          type="button"
          onClick={() => setActiveFilter("completed")}
          aria-pressed={activeFilter === "completed"}
          className={`rounded-2xl border p-4 text-left transition ${
            activeFilter === "completed"
              ? "border-[var(--bles-accent)] bg-[var(--bles-surface-2)] shadow-[0_0_0_1px_var(--bles-accent)]"
              : "border-[var(--bles-border)] bg-[var(--bles-surface-1)] hover:border-[var(--bles-accent)]"
          }`}
        >
          <p className="text-xs uppercase tracking-[0.16em] text-[var(--bles-text-muted)]">Pesanan Selesai</p>
          <p className="mt-2 text-2xl font-semibold text-[var(--bles-text)]">{summary.selesai}</p>
        </button>
      </div>

      {loading ? (
        <div className="rounded-2xl border border-[var(--bles-border)] bg-[var(--bles-surface-1)] p-8 text-sm text-[var(--bles-text-muted)]">
          Memuat pesanan...
        </div>
      ) : error ? (
        <div className="rounded-2xl border border-rose-400/30 bg-rose-500/10 p-5 text-sm text-rose-300">
          {error === "Unauthorized" ? (
            <>
              <p className="font-semibold">Sesi login kamu sudah habis.</p>
              <Link href="/login" className="mt-3 inline-flex rounded-full bg-[var(--bles-accent)] px-4 py-2 text-xs font-semibold uppercase tracking-[0.16em] text-[var(--bles-on-accent)]">
                Login Lagi
              </Link>
            </>
          ) : (
            error
          )}
        </div>
      ) : orders.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[var(--bles-border)] bg-[var(--bles-surface-1)] p-8 text-sm text-[var(--bles-text-muted)]">
          Belum ada pesanan.{" "}
          <Link href="/products" className="text-[var(--bles-accent)]">
            Mulai belanja
          </Link>
        </div>
      ) : (
        <section className="space-y-4">
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-lg font-semibold text-[var(--bles-text)]">{filterTitle}</h2>
            <p className="text-xs uppercase tracking-[0.16em] text-[var(--bles-text-muted)]">
              {filteredOrders.length} Pesanan
            </p>
          </div>

          {filteredOrders.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-[var(--bles-border)] bg-[var(--bles-surface-1)] p-8 text-sm text-[var(--bles-text-muted)]">
              {filterEmptyText}
            </div>
          ) : null}

          {filteredOrders.map((order) => {
            const step = statusStep(order.status);
            const stages = [
              { key: 1, label: "Sedang diproses" },
              { key: 2, label: "Sedang dalam perjalanan" },
              { key: 3, label: "Pesanan selesai" },
            ];

            return (
              <article key={order.id} className="rounded-2xl border border-[var(--bles-border)] bg-[var(--bles-surface-1)] p-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="text-xs uppercase tracking-[0.16em] text-[var(--bles-text-muted)]">Order #{order.id}</p>
                    <p className="mt-1 text-sm text-[var(--bles-text-muted)]">
                      {new Date(order.createdAt).toLocaleString("id-ID")}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs uppercase tracking-[0.16em] text-[var(--bles-text-muted)]">Status Saat Ini</p>
                    <p className="mt-1 text-sm font-semibold text-[var(--bles-accent)]">{statusToLabel(order.status)}</p>
                    <p className="mt-1 text-sm text-[var(--bles-text)]">Rp {order.total.toLocaleString("id-ID")}</p>
                    <p className="mt-1 text-xs text-[var(--bles-text-muted)]">
                      Pembayaran: {paymentStatusLabel(order.paymentStatus)}
                    </p>
                  </div>
                </div>

                <div className="mt-4 grid gap-2 sm:grid-cols-3">
                  {stages.map((stage) => {
                    const active = step >= stage.key;
                    return (
                      <div
                        key={`${order.id}-${stage.key}`}
                        className={`rounded-xl border px-3 py-2 text-xs uppercase tracking-[0.12em] ${
                          active
                            ? "border-[var(--bles-accent)] bg-[var(--bles-surface-2)] text-[var(--bles-text)]"
                            : "border-[var(--bles-border)] text-[var(--bles-text-muted)]"
                        }`}
                      >
                        {stage.label}
                      </div>
                    );
                  })}
                </div>

                <p className="mt-4 text-xs text-[var(--bles-text-muted)]">Alamat: {order.shippingAddress}</p>
                <div className="mt-2 rounded-xl border border-[var(--bles-border)] bg-[var(--bles-surface-2)] p-3 text-xs text-[var(--bles-text-muted)]">
                  <p>Pengiriman: {order.shippingMethod === "pickup" ? "Ambil di toko" : "Diantar Kurir BLESSTORE"}</p>
                  {order.shippingCarrier ? <p>Kurir: {order.shippingCarrier}</p> : null}
                  {order.shippingTrackingNumber ? <p>Resi: {order.shippingTrackingNumber}</p> : null}
                  {order.shippingNotes ? <p>Catatan pengiriman: {order.shippingNotes}</p> : null}
                  <p>Metode: {order.paymentMethod}{order.paymentProvider ? ` (${order.paymentProvider})` : ""}</p>
                  <p>Skor verifikasi AI: {order.paymentAiScore}</p>
                  {order.paymentNotes ? <p>Catatan: {order.paymentNotes}</p> : null}
                </div>

                {order.paymentMethod !== "cod" && order.paymentStatus !== "verified" ? (
                  <div className="mt-3 rounded-xl border border-[var(--bles-border)] bg-[var(--bles-surface-2)] p-3">
                    <p className="text-xs uppercase tracking-[0.12em] text-[var(--bles-text)]">Konfirmasi Pembayaran</p>
                    <div className="mt-3 grid gap-2 sm:grid-cols-2">
                      <input
                        value={paymentForms[order.id]?.paidAmount || ""}
                        onChange={(e) => updatePaymentForm(order.id, { paidAmount: e.target.value })}
                        placeholder="Nominal dibayar"
                        className="rounded-xl border border-[var(--bles-border)] bg-[var(--bles-surface-1)] px-3 py-2 text-sm text-[var(--bles-text)] outline-none"
                      />
                      <input
                        value={paymentForms[order.id]?.reference || ""}
                        onChange={(e) => updatePaymentForm(order.id, { reference: e.target.value })}
                        placeholder="ID referensi transaksi"
                        className="rounded-xl border border-[var(--bles-border)] bg-[var(--bles-surface-1)] px-3 py-2 text-sm text-[var(--bles-text)] outline-none"
                      />
                      <input
                        value={paymentForms[order.id]?.payerName || ""}
                        onChange={(e) => updatePaymentForm(order.id, { payerName: e.target.value })}
                        placeholder="Nama pengirim"
                        className="rounded-xl border border-[var(--bles-border)] bg-[var(--bles-surface-1)] px-3 py-2 text-sm text-[var(--bles-text)] outline-none"
                      />
                      <input
                        value={paymentForms[order.id]?.paymentProvider || ""}
                        onChange={(e) => updatePaymentForm(order.id, { paymentProvider: e.target.value })}
                        placeholder="Bank / e-wallet"
                        className="rounded-xl border border-[var(--bles-border)] bg-[var(--bles-surface-1)] px-3 py-2 text-sm text-[var(--bles-text)] outline-none"
                      />
                      <input
                        value={paymentForms[order.id]?.proofUrl || ""}
                        onChange={(e) => updatePaymentForm(order.id, { proofUrl: e.target.value })}
                        placeholder="URL bukti pembayaran"
                        className="rounded-xl border border-[var(--bles-border)] bg-[var(--bles-surface-1)] px-3 py-2 text-sm text-[var(--bles-text)] outline-none sm:col-span-2"
                      />
                      <input
                        type="file"
                        accept="image/png,image/jpeg,image/webp"
                        onChange={(e) => {
                          const file = e.target.files?.[0] || null;
                          setPaymentFiles((prev) => ({ ...prev, [order.id]: file }));
                        }}
                        className="rounded-xl border border-[var(--bles-border)] bg-[var(--bles-surface-1)] px-3 py-2 text-xs text-[var(--bles-text)] outline-none sm:col-span-2"
                      />
                    </div>
                    <div className="mt-3 flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => void uploadPaymentProof(order.id)}
                        disabled={uploadingProofId === order.id || !paymentFiles[order.id]}
                        className="rounded-full border border-[var(--bles-border)] px-4 py-2 text-xs font-semibold uppercase tracking-[0.16em] text-[var(--bles-text)] disabled:opacity-50"
                      >
                        {uploadingProofId === order.id ? "Upload..." : "Upload Bukti"}
                      </button>
                      {paymentForms[order.id]?.proofUrl ? (
                        <a
                          href={paymentForms[order.id].proofUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="text-xs text-[var(--bles-accent)]"
                        >
                          Lihat bukti
                        </a>
                      ) : null}
                    </div>
                    <button
                      type="button"
                      onClick={() => void submitPayment(order.id)}
                      disabled={submittingPaymentId === order.id || uploadingProofId === order.id}
                      className="mt-3 rounded-full bg-[var(--bles-accent)] px-4 py-2 text-xs font-semibold uppercase tracking-[0.16em] text-[var(--bles-on-accent)] disabled:opacity-50"
                    >
                      {submittingPaymentId === order.id ? "Memproses..." : "Saya Sudah Bayar"}
                    </button>
                  </div>
                ) : null}

                <div className="mt-4 space-y-2">
                  {order.items.map((item, idx) => (
                    <div key={`${order.id}-${item.productId}-${idx}`} className="flex items-center justify-between gap-3 rounded-xl border border-[var(--bles-border)] bg-[var(--bles-surface-2)] p-3">
                      <div className="flex min-w-0 items-center gap-3">
                        <div className="relative h-12 w-12 overflow-hidden rounded-md bg-[var(--bles-surface-3)]">
                          {item.image ? (
                            <Image src={item.image} alt={item.name} fill sizes="48px" className="object-cover" unoptimized />
                          ) : null}
                        </div>
                        <div className="min-w-0">
                          <p className="truncate text-sm font-medium text-[var(--bles-text)]">{item.name}</p>
                          <p className="text-xs text-[var(--bles-text-muted)]">Qty {item.qty}</p>
                        </div>
                      </div>
                      <p className="text-sm text-[var(--bles-text)]">Rp {(item.price * item.qty).toLocaleString("id-ID")}</p>
                    </div>
                  ))}
                </div>
              </article>
            );
          })}
        </section>
      )}
    </main>
  );
}
