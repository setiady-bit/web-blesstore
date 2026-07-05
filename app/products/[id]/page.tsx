"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import Image from "next/image";
import { addToCart } from "../../../lib/cart";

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
  sku: string;
  stock: number;
};

export default function ProductDetail() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const productId = params?.id;
  const [product, setProduct] = useState<Product | null>(null);
  const [activeImage, setActiveImage] = useState<string>("");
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
    if (!productId) return;
    const load = async () => {
      const res = await fetch(`/api/products/${productId}`, { cache: "no-store" });
      const data = (await res.json()) as { ok: boolean; data: Product };
      if (data.ok) {
        setProduct(data.data);
        setActiveImage(data.data.image || "");
        setSize(data.data.sizes?.[0] || "");
        setColor(data.data.colors?.[0] || "");
      }
    };
    load();
  }, [productId]);

  const priceAfter = useMemo(() => {
    if (!product) return 0;
    const basePrice = Number(product.price) || 0;
    const promo = Number(product.promoPrice ?? 0);
    if (promo > 0 && promo < basePrice) return promo;
    if (!product.discount || product.discount <= 0) return basePrice;
    return Math.max(0, basePrice - Math.floor((basePrice * product.discount) / 100));
  }, [product]);

  const showOriginalPrice = useMemo(() => {
    if (!product) return false;
    const basePrice = Number(product.price) || 0;
    return priceAfter > 0 && priceAfter < basePrice;
  }, [product, priceAfter]);

  const selectedSizeStock = useMemo(() => {
    if (!product || !size) return product?.stock || 0;
    return product.sizeStockSummary?.[size] ?? 0;
  }, [product, size]);

  const onAddToCart = async () => {
    if (!product) return false;
    if (selectedSizeStock <= 0) {
      pushToast("error", `Ukuran ${size} stok habis`);
      return false;
    }
    try {
      await addToCart({
        productId: product.id,
        name: product.name,
        price: priceAfter,
        size,
        color,
        qty: 1,
        image: product.image,
      });
      pushToast("success", "Mantap! Produk berhasil masuk keranjang.");
      return true;
    } catch (err) {
      pushToast("error", err instanceof Error ? err.message : "Gagal menambah keranjang");
      return false;
    }
  };

  const buyNow = async () => {
    const ok = await onAddToCart();
    if (ok) router.push("/cart");
  };

  if (!product) {
    return (
      <div className="p-10">
        <p className="text-slate-500">Memuat produk...</p>
      </div>
    );
  }

  return (
    <div className="p-10">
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

      <Link href="/products" className="text-xs font-semibold uppercase tracking-widest text-indigo-600">
        ← Kembali ke Katalog
      </Link>
      <div className="mt-6 grid gap-8 lg:grid-cols-[1.2fr_1fr]">
        <div>
          <div className="h-[420px] w-full overflow-hidden rounded-2xl border border-slate-200 bg-slate-100">
            {activeImage ? (
              <Image src={activeImage} alt={product.name} width={1200} height={900} className="h-full w-full object-contain p-2" unoptimized />
            ) : (
              <div className="h-full w-full bg-slate-200" />
            )}
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 text-slate-900 shadow-sm">
          <p className="text-xs uppercase tracking-widest text-slate-500">{product.category}</p>
          <h1 className="mt-2 text-2xl font-semibold">{product.name}</h1>
          <p className="mt-2 text-sm text-slate-500">{product.description || "Deskripsi belum tersedia."}</p>
          <div className="mt-4 text-lg font-semibold text-slate-900">
            Rp {priceAfter.toLocaleString("id-ID")}
            {showOriginalPrice ? (
              <span className="ml-2 text-xs font-medium text-rose-600 line-through">Rp {product.price.toLocaleString("id-ID")}</span>
            ) : product.discount > 0 ? (
              <span className="ml-2 text-xs text-rose-500">-{product.discount}%</span>
            ) : null}
          </div>
          <div className="mt-2 text-xs text-slate-500">Stok: {product.stock}</div>

          <div className="mt-6 space-y-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-widest text-slate-500">Ukuran</p>
              <div className="mt-2 flex flex-wrap gap-2">
                {product.sizes.map((s) => (
                  (() => {
                    const sizeStock = product.sizeStockSummary?.[s] ?? 0;
                    const isOut = sizeStock <= 0;
                    return (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setSize(s)}
                    disabled={isOut}
                    className={`rounded-full border px-3 py-1 text-xs ${
                      size === s ? "border-indigo-500 text-indigo-600" : "border-slate-200 text-slate-600"
                    } ${isOut ? "opacity-50 cursor-not-allowed" : ""}`}
                  >
                    {s}{isOut ? " (Stok habis)" : ` (${sizeStock})`}
                  </button>
                    );
                  })()
                ))}
              </div>
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-widest text-slate-500">Warna</p>
              <div className="mt-2 flex flex-wrap gap-2">
                {product.colors.map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setColor(c)}
                    className={`rounded-full border px-3 py-1 text-xs ${
                      color === c ? "border-indigo-500 text-indigo-600" : "border-slate-200 text-slate-600"
                    }`}
                  >
                    {c}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="mt-6 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => {
                void onAddToCart();
              }}
              className="rounded-full border border-slate-200 px-4 py-2 text-xs font-semibold uppercase tracking-widest text-slate-700"
            >
              Tambah ke Keranjang
            </button>
            <button
              type="button"
              onClick={() => {
                void buyNow();
              }}
              className="rounded-full bg-indigo-600 px-4 py-2 text-xs font-semibold uppercase tracking-widest text-white"
            >
              Beli Sekarang
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
