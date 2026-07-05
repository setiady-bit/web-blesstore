"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { addToCart } from "../../lib/cart";

type Product = {
  id: number;
  name: string;
  category: string;
  price: number;
  promoPrice?: number | null;
  discount: number;
  status: "active" | "inactive";
  sizes: string[];
  colors: string[];
  sizeStockSummary?: Record<string, number>;
  image: string;
  description: string;
  stock: number;
};

export default function DetailProdukPage() {
  const router = useRouter();
  const [products, setProducts] = useState<Product[]>([]);
  const [selectedId, setSelectedId] = useState<number>(0);
  const [size, setSize] = useState("");
  const [color, setColor] = useState("");
  const [toast, setToast] = useState<{ type: "success" | "error"; text: string } | null>(null);

  const pushToast = (type: "success" | "error", text: string) => {
    setToast({ type, text });
    window.setTimeout(() => {
      setToast((prev) => (prev?.text === text ? null : prev));
    }, 2400);
  };

  useEffect(() => {
    const load = async () => {
      const res = await fetch("/api/products", { cache: "no-store" });
      const data = (await res.json()) as { ok: boolean; data: Product[] };
      if (!data.ok) return;
      const active = (data.data || []).filter((p) => p.status === "active");
      setProducts(active);
      if (active.length > 0) {
        setSelectedId(active[0].id);
        setSize(active[0].sizes?.[0] || "");
        setColor(active[0].colors?.[0] || "");
      }
    };
    load();
  }, []);

  const selected = useMemo(
    () => products.find((p) => p.id === selectedId) || null,
    [products, selectedId]
  );

  const finalPrice = useMemo(() => {
    if (!selected) return 0;
    if (selected.promoPrice && selected.promoPrice > 0) return selected.promoPrice;
    if (!selected.discount) return selected.price;
    return Math.max(0, selected.price - Math.floor((selected.price * selected.discount) / 100));
  }, [selected]);

  const selectedSizeStock = useMemo(() => {
    if (!selected || !size) return selected?.stock || 0;
    return selected.sizeStockSummary?.[size] ?? 0;
  }, [selected, size]);

  const handleAddToCart = async () => {
    if (!selected) return false;
    if (selectedSizeStock <= 0) {
      pushToast("error", `Ukuran ${size} stok habis`);
      return false;
    }
    try {
      await addToCart({
        productId: selected.id,
        name: selected.name,
        price: finalPrice,
        qty: 1,
        image: selected.image,
        size,
        color,
      });
      pushToast("success", "Mantap! Produk berhasil masuk keranjang.");
      return true;
    } catch (err) {
      pushToast("error", err instanceof Error ? err.message : "Gagal menambah keranjang");
      return false;
    }
  };

  const handleBuyNow = async () => {
    const ok = await handleAddToCart();
    if (ok) router.push("/cart");
  };

  if (!selected) {
    return (
      <div className="mx-auto min-h-screen max-w-6xl px-5 pt-36 pb-16">
        <p className="text-sm text-[var(--bles-text-muted)]">Belum ada produk aktif dari admin.</p>
      </div>
    );
  }

  return (
    <div className="mx-auto min-h-screen max-w-6xl px-5 pt-32 pb-16">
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

      <div className="mb-6 flex items-center justify-between gap-3">
        <div>
          <p className="text-xs uppercase tracking-[0.2em] text-[var(--bles-accent)]">Detail Produk</p>
          <h1 className="mt-2 text-3xl font-semibold text-[var(--bles-text)]">Pilih Produk & Variasi</h1>
        </div>
        <Link
          href="/products"
          className="rounded-full border border-[var(--bles-border)] px-4 py-2 text-xs uppercase tracking-[0.16em] text-[var(--bles-text-muted)]"
        >
          Lihat Katalog
        </Link>
      </div>

      <div className="mb-5 rounded-2xl border border-[var(--bles-border)] bg-[var(--bles-surface-1)] p-4">
        <label className="mb-2 block text-xs uppercase tracking-[0.14em] text-[var(--bles-text-muted)]">
          Produk Admin
        </label>
        <select
          value={selectedId}
          onChange={(e) => {
            const id = Number(e.target.value);
            const product = products.find((p) => p.id === id);
            setSelectedId(id);
            setSize(product?.sizes?.[0] || "");
            setColor(product?.colors?.[0] || "");
          }}
          className="w-full rounded-xl border border-[var(--bles-border)] bg-[var(--bles-surface-2)] px-3 py-2 text-sm text-[var(--bles-text)] outline-none"
        >
          {products.map((p) => (
            <option key={p.id} value={p.id}>
              {p.name}
            </option>
          ))}
        </select>
      </div>

      <div className="grid gap-6 rounded-2xl border border-[var(--bles-border)] bg-[var(--bles-surface-1)] p-5 lg:grid-cols-[1.2fr_1fr]">
        <div className="flex h-[420px] items-center justify-center overflow-hidden rounded-xl bg-[var(--bles-surface-2)]">
          {selected.image ? (
            <Image src={selected.image} alt={selected.name} width={1200} height={900} className="h-full w-full object-contain p-2" unoptimized />
          ) : (
            <div className="h-[420px] w-full" />
          )}
        </div>

        <div>
          <p className="text-xs uppercase tracking-[0.16em] text-[var(--bles-text-muted)]">{selected.category}</p>
          <h2 className="mt-2 text-2xl font-semibold text-[var(--bles-text)]">{selected.name}</h2>
          <p className="mt-2 text-sm text-[var(--bles-text-muted)]">{selected.description || "Deskripsi belum tersedia."}</p>

          <div className="mt-4 text-xl font-semibold text-[var(--bles-text)]">
            Rp {finalPrice.toLocaleString("id-ID")}
            {selected.promoPrice && selected.promoPrice > 0 && selected.promoPrice < selected.price ? (
              <span className="ml-2 text-xs text-[var(--bles-text-muted)] line-through">
                Rp {selected.price.toLocaleString("id-ID")}
              </span>
            ) : selected.discount > 0 ? (
              <span className="ml-2 text-xs text-rose-500">-{selected.discount}%</span>
            ) : null}
          </div>
          <p className="mt-2 text-xs text-[var(--bles-text-muted)]">Stok: {selected.stock}</p>

          <div className="mt-5">
            <p className="text-xs uppercase tracking-[0.16em] text-[var(--bles-text-muted)]">Ukuran</p>
            <div className="mt-2 flex flex-wrap gap-2">
              {selected.sizes.map((s) => (
                (() => {
                  const sizeStock = selected.sizeStockSummary?.[s] ?? 0;
                  const isOut = sizeStock <= 0;
                  return (
                <button
                  key={s}
                  type="button"
                  onClick={() => setSize(s)}
                  disabled={isOut}
                  className={`rounded-full border px-3 py-1 text-xs ${
                    size === s
                      ? "border-[var(--bles-accent)] text-[var(--bles-accent)]"
                      : "border-[var(--bles-border)] text-[var(--bles-text-muted)]"
                  } ${isOut ? "opacity-50 cursor-not-allowed" : ""}`}
                >
                  {s}{isOut ? " (Stok habis)" : ` (${sizeStock})`}
                </button>
                  );
                })()
              ))}
            </div>
          </div>

          <div className="mt-4">
            <p className="text-xs uppercase tracking-[0.16em] text-[var(--bles-text-muted)]">Warna</p>
            <div className="mt-2 flex flex-wrap gap-2">
              {selected.colors.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setColor(c)}
                  className={`rounded-full border px-3 py-1 text-xs ${
                    color === c
                      ? "border-[var(--bles-accent)] text-[var(--bles-accent)]"
                      : "border-[var(--bles-border)] text-[var(--bles-text-muted)]"
                  }`}
                >
                  {c}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-6 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => {
                void handleAddToCart();
              }}
              className="rounded-full border border-[var(--bles-border)] px-4 py-2 text-xs font-semibold uppercase tracking-[0.16em] text-[var(--bles-text)]"
            >
              Tambahkan ke Keranjang
            </button>
            <button
              type="button"
              onClick={() => {
                void handleBuyNow();
              }}
              className="rounded-full bg-[var(--bles-accent)] px-4 py-2 text-xs font-semibold uppercase tracking-[0.16em] text-[var(--bles-on-accent)]"
            >
              Beli Sekarang
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
