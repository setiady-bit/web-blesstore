"use client";

import Image from "next/image";
import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { CartItem, readCart, removeCartItem, updateCartQty } from "../../lib/cart";

export default function CartPage() {
  const router = useRouter();
  const [items, setItems] = useState<CartItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [toast, setToast] = useState<{ type: "success" | "error"; text: string } | null>(null);

  const pushToast = (type: "success" | "error", text: string) => {
    setToast({ type, text });
    window.setTimeout(() => {
      setToast((prev) => (prev?.text === text ? null : prev));
    }, 2600);
  };

  const loadCart = async () => {
    try {
      const data = await readCart();
      setItems(data);
      setError("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal memuat keranjang");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadCart();
  }, []);

  const subtotal = useMemo(() => items.reduce((acc, item) => acc + item.price * item.qty, 0), [items]);
  const total = subtotal;

  const updateQty = async (index: number, delta: number) => {
    const next = [...items];
    const current = next[index];
    if (!current) return;
    const nextQty = Math.max(1, current.qty + delta);
    current.qty = nextQty;
    setItems(next);
    try {
      await updateCartQty(current.productId, nextQty, current.size, current.color);
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Gagal update jumlah";
      setError(msg);
      pushToast("error", msg);
      await loadCart();
    }
  };

  const removeItem = async (index: number) => {
    const next = items.filter((_, i) => i !== index);
    const current = items[index];
    setItems(next);
    if (!current) return;
    try {
      await removeCartItem(current.productId, current.size, current.color);
      pushToast("success", "Produk berhasil dihapus dari keranjang.");
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Gagal menghapus item";
      setError(msg);
      pushToast("error", msg);
      await loadCart();
    }
  };

  const goCheckout = () => {
    if (items.length === 0) return;
    router.push("/checkout");
  };

  return (
    <main className="mx-auto min-h-screen max-w-6xl px-5 pt-32 pb-16">
      {toast ? (
        <div className="fixed inset-x-0 top-24 z-[1200] flex justify-center px-4">
          <div
            className={`flex w-full max-w-md items-start gap-3 rounded-xl border bg-white px-4 py-3 text-sm shadow-lg ${
              toast.type === "success" ? "border-emerald-300 text-emerald-700" : "border-rose-300 text-rose-700"
            }`}
          >
            <span className="mt-[1px] text-base leading-none">{toast.type === "success" ? "✓" : "!"}</span>
            <span className="font-medium leading-5">{toast.text}</span>
          </div>
        </div>
      ) : null}

      <div className="mb-6 flex items-end justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-[0.2em] text-[var(--bles-accent)]">Keranjang</p>
          <h1 className="mt-2 text-3xl font-semibold text-[var(--bles-text)]">Belanja Kamu</h1>
        </div>
        <Link href="/products" className="text-xs uppercase tracking-[0.16em] text-[var(--bles-text-muted)]">
          Lanjut Belanja
        </Link>
      </div>

      {loading && (
        <div className="rounded-2xl border border-[var(--bles-border)] bg-[var(--bles-surface-1)] p-8 text-sm text-[var(--bles-text-muted)]">
          Memuat keranjang...
        </div>
      )}
      {!!error && (
        <div className="mb-4 rounded-xl border border-rose-400/30 bg-rose-500/10 p-3 text-sm text-rose-300">{error}</div>
      )}

      {!loading && items.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[var(--bles-border)] bg-[var(--bles-surface-1)] p-8 text-sm text-[var(--bles-text-muted)]">
          Keranjang masih kosong.
        </div>
      ) : !loading ? (
        <div className="grid gap-6 lg:grid-cols-[1.45fr_1fr]">
          <section className="space-y-3">
            {items.map((item, idx) => (
              <article key={`${item.productId}-${item.size}-${item.color}-${idx}`} className="rounded-2xl border border-[var(--bles-border)] bg-[var(--bles-surface-1)] p-4">
                <div className="flex gap-4">
                  <div className="relative h-24 w-20 overflow-hidden rounded-lg bg-[var(--bles-surface-2)]">
                    {item.image ? (
                      <Image src={item.image} alt={item.name} fill sizes="80px" className="object-cover" unoptimized />
                    ) : null}
                  </div>
                  <div className="flex flex-1 justify-between gap-3">
                    <div>
                      <h3 className="text-sm font-semibold text-[var(--bles-text)]">{item.name}</h3>
                      <p className="mt-1 text-xs text-[var(--bles-text-muted)]">
                        {item.size ? `Ukuran: ${item.size}` : "Ukuran: -"} {item.color ? `| Warna: ${item.color}` : ""}
                      </p>
                      <p className="mt-2 text-sm text-[var(--bles-text)]">Rp {item.price.toLocaleString("id-ID")}</p>
                    </div>
                    <div className="flex flex-col items-end justify-between">
                      <button
                        type="button"
                        onClick={() => removeItem(idx)}
                        className="text-xs uppercase tracking-[0.12em] text-rose-500"
                      >
                        Hapus
                      </button>
                      <div className="flex items-center gap-2 rounded-full border border-[var(--bles-border)] px-2 py-1">
                        <button type="button" onClick={() => updateQty(idx, -1)} className="px-2 text-sm text-[var(--bles-text)]">-</button>
                        <span className="min-w-5 text-center text-xs text-[var(--bles-text)]">{item.qty}</span>
                        <button type="button" onClick={() => updateQty(idx, 1)} className="px-2 text-sm text-[var(--bles-text)]">+</button>
                      </div>
                    </div>
                  </div>
                </div>
              </article>
            ))}
          </section>

          <aside className="h-fit rounded-2xl border border-[var(--bles-border)] bg-[var(--bles-surface-1)] p-5">
            <h2 className="text-sm uppercase tracking-[0.16em] text-[var(--bles-text)]">Ringkasan</h2>
            <div className="mt-4 space-y-2 text-sm">
              <div className="flex justify-between text-[var(--bles-text-muted)]">
                <span>Subtotal</span>
                <span>Rp {subtotal.toLocaleString("id-ID")}</span>
              </div>
            </div>
            <div className="mt-4 border-t border-[var(--bles-border)] pt-4">
              <div className="flex justify-between text-base font-semibold text-[var(--bles-text)]">
                <span>Total</span>
                <span>Rp {total.toLocaleString("id-ID")}</span>
              </div>
            </div>
            <button
              type="button"
              onClick={goCheckout}
              className="mt-5 w-full rounded-full bg-[var(--bles-accent)] px-4 py-3 text-xs font-semibold uppercase tracking-[0.16em] text-[var(--bles-on-accent)]"
            >
              Checkout
            </button>
          </aside>
        </div>
      ) : null}
    </main>
  );
}
