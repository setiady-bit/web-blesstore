"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { CartItem, readCart } from "../../lib/cart";
import { EwalletProvider, PaymentMethod } from "../../lib/payment";

type UserProfile = {
  id: number;
  name: string;
  email: string;
  phone: string;
  address: string;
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

type StoreSettings = {
  storeName: string;
  storeTagline: string;
  serviceArea: string;
  storeAddress: string;
  whatsappNumber: string;
  operationalHours: string;
  deliveryFee: number;
  deliveryEnabled: boolean;
  pickupEnabled: boolean;
  codEnabled: boolean;
};

export default function CheckoutPage() {
  const [items, setItems] = useState<CartItem[]>([]);
  const [ordered, setOrdered] = useState(false);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [customerPhone, setCustomerPhone] = useState("");
  const [shippingAddress, setShippingAddress] = useState("");
  const [shippingMethod, setShippingMethod] = useState<"delivery" | "pickup">("delivery");
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("transfer_bank");
  const [paymentProvider, setPaymentProvider] = useState<EwalletProvider>("dana");
  const [paymentProofUrl, setPaymentProofUrl] = useState("");
  const [paymentProofFile, setPaymentProofFile] = useState<File | null>(null);
  const [uploadingProof, setUploadingProof] = useState(false);
  const [paymentConfig, setPaymentConfig] = useState<AdminPaymentConfig | null>(null);
  const [storeSettings, setStoreSettings] = useState<StoreSettings | null>(null);
  const [copiedField, setCopiedField] = useState<string | null>(null);

  const copyToClipboard = async (text: string, field: string) => {
    if (!text) return;
    try {
      await navigator.clipboard.writeText(text);
      setCopiedField(field);
      window.setTimeout(() => {
        setCopiedField((prev) => (prev === field ? null : prev));
      }, 1500);
    } catch {
      setError("Gagal menyalin, silakan salin manual");
    }
  };

  useEffect(() => {
    const load = async () => {
      try {
        const [cartData, profileRes, paymentConfigRes, storeSettingsRes] = await Promise.all([
          readCart(),
          fetch("/api/user/profile", { cache: "no-store" }),
          fetch("/api/payment-config", { cache: "no-store" }),
          fetch("/api/store-settings", { cache: "no-store" }),
        ]);
        if (!profileRes.ok) {
          throw new Error("Silakan login dulu sebelum checkout");
        }
        const profileJson = (await profileRes.json()) as { ok: boolean; data: UserProfile; message?: string };
        if (!profileJson.ok || !profileJson.data) {
          throw new Error(profileJson.message || "Gagal memuat profil user");
        }
        setProfile(profileJson.data);
        setCustomerPhone(profileJson.data.phone || "");
        setShippingAddress(profileJson.data.address || "");
        setItems(cartData);
        if (paymentConfigRes.ok) {
          const paymentConfigJson = (await paymentConfigRes.json()) as { ok: boolean; data?: AdminPaymentConfig };
          if (paymentConfigJson.ok && paymentConfigJson.data) {
            setPaymentConfig(paymentConfigJson.data);
          }
        }
        if (storeSettingsRes.ok) {
          const storeSettingsJson = (await storeSettingsRes.json()) as { ok: boolean; data?: StoreSettings };
          if (storeSettingsJson.ok && storeSettingsJson.data) {
            setStoreSettings(storeSettingsJson.data);
            if (!storeSettingsJson.data.deliveryEnabled && storeSettingsJson.data.pickupEnabled) {
              setShippingMethod("pickup");
            }
          }
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : "Gagal memuat checkout");
      } finally {
        setLoading(false);
      }
    };
    void load();
  }, []);

  const subtotal = useMemo(() => items.reduce((acc, item) => acc + item.price * item.qty, 0), [items]);
  const deliveryFee = storeSettings?.deliveryFee ?? 30000;
  const serviceArea = storeSettings?.serviceArea || "Kecamatan Toba";
  const shipping = items.length > 0 ? (shippingMethod === "delivery" ? deliveryFee : 0) : 0;
  const total = subtotal + shipping;
  const nonCodPayment = paymentMethod !== "cod";

  const uploadPaymentProof = async (file = paymentProofFile) => {
    if (!file) return "";
    try {
      setUploadingProof(true);
      setError("");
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
      setPaymentProofUrl(data.data.url);
      setPaymentProofFile(null);
      return data.data.url;
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload bukti pembayaran gagal");
      return "";
    } finally {
      setUploadingProof(false);
    }
  };

  const onSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (items.length === 0) return;

    const form = e.currentTarget;
    let proofUrl = paymentProofUrl.trim();
    if (nonCodPayment && !proofUrl && paymentProofFile) {
      proofUrl = await uploadPaymentProof(paymentProofFile);
    }
    if (nonCodPayment && !proofUrl) {
      setError("Upload bukti pembayaran dulu sebelum membuat pesanan");
      return;
    }

    const payload = {
      customerPhone: customerPhone.trim(),
      shippingAddress: shippingAddress.trim(),
      shippingMethod,
      paymentMethod,
      paymentProvider: paymentMethod === "ewallet" ? paymentProvider : paymentMethod,
      paymentProofUrl: proofUrl,
    };

    try {
      setSubmitting(true);
      setError("");
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = (await res.json()) as { ok: boolean; message?: string };
      if (!res.ok || !data.ok) throw new Error(data.message || "Checkout gagal");
      setItems([]);
      setOrdered(true);
      window.dispatchEvent(new Event("cartchange"));
      form.reset();
      setPaymentProofUrl("");
      setPaymentProofFile(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Checkout gagal");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="mx-auto min-h-screen max-w-6xl px-5 pt-32 pb-16">
      <div className="mb-6">
        <p className="text-xs uppercase tracking-[0.2em] text-[var(--bles-accent)]">Checkout</p>
        <h1 className="mt-2 text-3xl font-semibold text-[var(--bles-text)]">Selesaikan Pesanan</h1>
      </div>

      {loading ? (
        <div className="rounded-2xl border border-[var(--bles-border)] bg-[var(--bles-surface-1)] p-8 text-sm text-[var(--bles-text-muted)]">
          Memuat checkout...
        </div>
      ) : ordered ? (
        <div className="rounded-2xl border border-[var(--bles-border)] bg-[var(--bles-surface-1)] p-8">
          <h2 className="text-xl font-semibold text-[var(--bles-text)]">Pesanan berhasil dibuat.</h2>
          <p className="mt-2 text-sm text-[var(--bles-text-muted)]">
            Bukti pembayaran sudah masuk ke admin. Pesanan akan diproses setelah admin mengonfirmasi pembayaran.
          </p>
          <div className="mt-5 flex flex-wrap gap-3">
            <Link
              href="/orders"
              className="inline-flex rounded-full bg-[var(--bles-accent)] px-4 py-2 text-xs font-semibold uppercase tracking-[0.16em] text-[var(--bles-on-accent)]"
            >
              Lihat Status Pesanan
            </Link>
            <Link
              href="/products"
              className="inline-flex rounded-full border border-[var(--bles-border)] px-4 py-2 text-xs font-semibold uppercase tracking-[0.16em] text-[var(--bles-text)]"
            >
              Kembali Belanja
            </Link>
          </div>
        </div>
      ) : (
        <div className="grid gap-6 lg:grid-cols-[1.35fr_1fr]">
          {!!error && (
            <div className="lg:col-span-2 rounded-xl border border-rose-400/30 bg-rose-500/10 p-3 text-sm text-rose-300">{error}</div>
          )}
          <form onSubmit={onSubmit} className="rounded-2xl border border-[var(--bles-border)] bg-[var(--bles-surface-1)] p-5">
            <h2 className="text-sm uppercase tracking-[0.16em] text-[var(--bles-text)]">Data Pengiriman</h2>
            <div className="mt-4 grid gap-2">
              <label className="flex items-center gap-2 rounded-xl border border-[var(--bles-border)] bg-[var(--bles-surface-2)] px-3 py-2 text-sm text-[var(--bles-text-muted)]">
                <input
                  type="radio"
                  name="shippingMethod"
                  value="delivery"
                  checked={shippingMethod === "delivery"}
                  disabled={storeSettings?.deliveryEnabled === false}
                  onChange={() => setShippingMethod("delivery")}
                />
                Diantar Kurir BLESSTORE area {serviceArea} (Ongkir Rp {deliveryFee.toLocaleString("id-ID")})
              </label>
              <label className="flex items-center gap-2 rounded-xl border border-[var(--bles-border)] bg-[var(--bles-surface-2)] px-3 py-2 text-sm text-[var(--bles-text-muted)]">
                <input
                  type="radio"
                  name="shippingMethod"
                  value="pickup"
                  checked={shippingMethod === "pickup"}
                  disabled={storeSettings?.pickupEnabled === false}
                  onChange={() => setShippingMethod("pickup")}
                />
                Ambil di Toko (Gratis Ongkir)
              </label>
            </div>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <input
                value={profile?.name || ""}
                readOnly
                placeholder="Nama lengkap"
                className="rounded-xl border border-[var(--bles-border)] bg-[var(--bles-surface-2)] px-3 py-2 text-sm text-[var(--bles-text)] outline-none opacity-80"
              />
              <input
                value={customerPhone}
                onChange={(e) => setCustomerPhone(e.target.value)}
                required
                placeholder="No. WhatsApp"
                className="rounded-xl border border-[var(--bles-border)] bg-[var(--bles-surface-2)] px-3 py-2 text-sm text-[var(--bles-text)] outline-none"
              />
              <input
                value={profile?.email || ""}
                readOnly
                placeholder="Email"
                type="email"
                className="rounded-xl border border-[var(--bles-border)] bg-[var(--bles-surface-2)] px-3 py-2 text-sm text-[var(--bles-text)] outline-none sm:col-span-2 opacity-80"
              />
              <textarea
                value={shippingAddress}
                onChange={(e) => setShippingAddress(e.target.value)}
                required={shippingMethod === "delivery"}
                placeholder={shippingMethod === "delivery" ? `Alamat lengkap di area ${serviceArea}` : "Catatan pickup (opsional)"}
                rows={4}
                className="rounded-xl border border-[var(--bles-border)] bg-[var(--bles-surface-2)] px-3 py-2 text-sm text-[var(--bles-text)] outline-none sm:col-span-2"
              />
            </div>

            <h3 className="mt-6 text-sm uppercase tracking-[0.16em] text-[var(--bles-text)]">Pembayaran</h3>
            <div className="mt-3 grid gap-2">
              <label className="flex items-center gap-2 rounded-xl border border-[var(--bles-border)] bg-[var(--bles-surface-2)] px-3 py-2 text-sm text-[var(--bles-text-muted)]">
                <input
                  type="radio"
                  name="paymentMethod"
                  value="ewallet"
                  checked={paymentMethod === "ewallet"}
                  onChange={() => setPaymentMethod("ewallet")}
                />
                E-Wallet (DANA/OVO/GoPay/ShopeePay)
              </label>
              <label className="flex items-center gap-2 rounded-xl border border-[var(--bles-border)] bg-[var(--bles-surface-2)] px-3 py-2 text-sm text-[var(--bles-text-muted)]">
                <input
                  type="radio"
                  name="paymentMethod"
                  value="transfer_bank"
                  checked={paymentMethod === "transfer_bank"}
                  onChange={() => setPaymentMethod("transfer_bank")}
                />
                Transfer Bank
              </label>
              <label className="flex items-center gap-2 rounded-xl border border-[var(--bles-border)] bg-[var(--bles-surface-2)] px-3 py-2 text-sm text-[var(--bles-text-muted)]">
                <input
                  type="radio"
                  name="paymentMethod"
                  value="qris"
                  checked={paymentMethod === "qris"}
                  onChange={() => setPaymentMethod("qris")}
                />
                QRIS
              </label>
              <label className="flex items-center gap-2 rounded-xl border border-[var(--bles-border)] bg-[var(--bles-surface-2)] px-3 py-2 text-sm text-[var(--bles-text-muted)]">
                <input
                  type="radio"
                  name="paymentMethod"
                  value="cod"
                  checked={paymentMethod === "cod"}
                  disabled={storeSettings?.codEnabled === false}
                  onChange={() => setPaymentMethod("cod")}
                />
                COD
              </label>
            </div>

            {paymentMethod === "ewallet" ? (
              <div className="mt-3 grid gap-2">
                <select
                  value={paymentProvider}
                  onChange={(e) => setPaymentProvider(e.target.value as EwalletProvider)}
                  className="rounded-xl border border-[var(--bles-border)] bg-[var(--bles-surface-2)] px-3 py-2 text-sm text-[var(--bles-text)] outline-none"
                >
                  <option value="dana">DANA</option>
                  <option value="ovo">OVO</option>
                  <option value="gopay">GoPay</option>
                  <option value="shopeepay">ShopeePay</option>
                </select>
                <div className="rounded-xl border border-[var(--bles-border)] bg-[var(--bles-surface-2)] p-3 text-xs text-[var(--bles-text-muted)]">
                  <p>Provider Admin: {(paymentConfig?.ewalletProvider || "-").toUpperCase()}</p>
                  <div className="flex items-center gap-2">
                    <p>No E-Wallet: {paymentConfig?.ewalletNumber || "-"}</p>
                    {paymentConfig?.ewalletNumber ? (
                      <button
                        type="button"
                        onClick={() => copyToClipboard(paymentConfig.ewalletNumber, "ewallet")}
                        className="rounded-full border border-[var(--bles-border)] px-2 py-0.5 text-[10px] uppercase tracking-[0.08em] text-[var(--bles-text)]"
                      >
                        {copiedField === "ewallet" ? "Tersalin" : "Salin"}
                      </button>
                    ) : null}
                  </div>
                  <p>Atas Nama: {paymentConfig?.ewalletHolder || "-"}</p>
                </div>
              </div>
            ) : null}

            {paymentMethod === "qris" ? (
              <div className="mt-3 rounded-xl border border-[var(--bles-border)] bg-[var(--bles-surface-2)] p-3">
                <p className="text-sm text-[var(--bles-text)]">Scan QRIS untuk pembayaran.</p>
                <p className="mt-1 text-xs text-[var(--bles-text-muted)]">
                  {paymentConfig?.qrisLabel
                    ? `QRIS penerima: ${paymentConfig.qrisLabel}`
                    : "QRIS admin belum diatur, silakan isi di dashboard admin."}
                </p>
                <div className="relative mt-3 h-48 w-48 overflow-hidden rounded-lg border border-[var(--bles-border)]">
                  <Image
                    src={paymentConfig?.qrisImageUrl || "/payments/qris.png"}
                    alt="QRIS"
                    fill
                    sizes="192px"
                    className="object-cover"
                    unoptimized
                  />
                </div>
              </div>
            ) : null}

            {paymentMethod === "transfer_bank" ? (
              <div className="mt-3 rounded-xl border border-[var(--bles-border)] bg-[var(--bles-surface-2)] p-3 text-xs text-[var(--bles-text-muted)]">
                <p>Bank Admin: {paymentConfig?.bankName || "-"}</p>
                <div className="flex items-center gap-2">
                  <p>No Rekening: {paymentConfig?.bankAccountNumber || "-"}</p>
                  {paymentConfig?.bankAccountNumber ? (
                    <button
                      type="button"
                      onClick={() => copyToClipboard(paymentConfig.bankAccountNumber, "bank")}
                      className="rounded-full border border-[var(--bles-border)] px-2 py-0.5 text-[10px] uppercase tracking-[0.08em] text-[var(--bles-text)]"
                    >
                      {copiedField === "bank" ? "Tersalin" : "Salin"}
                    </button>
                  ) : null}
                </div>
                <p>Atas Nama: {paymentConfig?.bankAccountHolder || "-"}</p>
              </div>
            ) : null}

            {paymentMethod === "cod" ? (
              <p className="mt-3 text-xs text-[var(--bles-text-muted)]">
                COD dibayar saat barang diterima.
              </p>
            ) : null}

            {nonCodPayment ? (
              <div className="mt-4 rounded-xl border border-[var(--bles-border)] bg-[var(--bles-surface-2)] p-3">
                <p className="text-xs uppercase tracking-[0.12em] text-[var(--bles-text)]">Upload Bukti Pembayaran</p>
                <div className="mt-3 grid gap-2">
                  <input
                    type="file"
                    required={nonCodPayment && !paymentProofUrl}
                    accept="image/png,image/jpeg,image/webp"
                    onChange={(e) => setPaymentProofFile(e.target.files?.[0] || null)}
                    className="rounded-xl border border-[var(--bles-border)] bg-[var(--bles-surface-1)] px-3 py-2 text-xs text-[var(--bles-text)] outline-none"
                  />
                </div>
                <div className="mt-3 flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => void uploadPaymentProof()}
                    disabled={uploadingProof || !paymentProofFile}
                    className="rounded-full border border-[var(--bles-border)] px-4 py-2 text-xs font-semibold uppercase tracking-[0.16em] text-[var(--bles-text)] disabled:opacity-50"
                  >
                    {uploadingProof ? "Upload..." : "Upload Bukti"}
                  </button>
                  {paymentProofUrl ? (
                    <a href={paymentProofUrl} target="_blank" rel="noreferrer" className="text-xs text-[var(--bles-accent)]">
                      Lihat bukti
                    </a>
                  ) : null}
                </div>
                <p className="mt-2 text-xs text-[var(--bles-text-muted)]">
                  Setelah bukti pembayaran dikirim, pesanan masuk ke admin untuk dicek dan dikonfirmasi.
                </p>
              </div>
            ) : null}

            <button
              type="submit"
              disabled={items.length === 0 || submitting || uploadingProof}
              className="mt-6 w-full rounded-full bg-[var(--bles-accent)] px-4 py-3 text-xs font-semibold uppercase tracking-[0.16em] text-[var(--bles-on-accent)] disabled:opacity-40"
            >
              {submitting ? "Memproses..." : "Buat Pesanan"}
            </button>
          </form>

          <aside className="h-fit rounded-2xl border border-[var(--bles-border)] bg-[var(--bles-surface-1)] p-5">
            <h2 className="text-sm uppercase tracking-[0.16em] text-[var(--bles-text)]">Ringkasan Pesanan</h2>
            <div className="mt-4 space-y-3">
              {items.map((item, idx) => (
                <div key={`${item.productId}-${idx}`} className="flex items-center justify-between gap-3 text-sm">
                  <p className="text-[var(--bles-text-muted)]">
                    {item.name} <span className="text-xs">x{item.qty}</span>
                  </p>
                  <p className="text-[var(--bles-text)]">Rp {(item.price * item.qty).toLocaleString("id-ID")}</p>
                </div>
              ))}
            </div>
            <div className="mt-4 space-y-2 border-t border-[var(--bles-border)] pt-4 text-sm">
              <div className="flex justify-between text-[var(--bles-text-muted)]">
                <span>Metode Kirim</span>
                <span>{shippingMethod === "delivery" ? "Diantar Kurir BLESSTORE" : "Ambil di Toko"}</span>
              </div>
              <div className="flex justify-between text-[var(--bles-text-muted)]">
                <span>Subtotal</span>
                <span>Rp {subtotal.toLocaleString("id-ID")}</span>
              </div>
              <div className="flex justify-between text-[var(--bles-text-muted)]">
                <span>Ongkir</span>
                <span>Rp {shipping.toLocaleString("id-ID")}</span>
              </div>
              <div className="flex justify-between text-base font-semibold text-[var(--bles-text)]">
                <span>Total</span>
                <span>Rp {total.toLocaleString("id-ID")}</span>
              </div>
            </div>
            <Link href="/cart" className="mt-4 inline-block text-xs uppercase tracking-[0.16em] text-[var(--bles-text-muted)]">
              Kembali ke Keranjang
            </Link>
          </aside>
        </div>
      )}
    </main>
  );
}
