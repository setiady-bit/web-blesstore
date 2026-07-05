"use client";

import Image from "next/image";
import { Suspense, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";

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
  sku: string;
  stock: number;
};

function ProductsContent() {
  const searchParams = useSearchParams();
  const [products, setProducts] = useState<Product[]>([]);
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState(() => {
    const categoryParam = searchParams.get("category");
    return categoryParam?.trim() || "all";
  });
  const [size, setSize] = useState("all");
  const [color, setColor] = useState("all");
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [sort, setSort] = useState("terbaru");

  useEffect(() => {
    const load = async () => {
      const res = await fetch("/api/products", { cache: "no-store" });
      const data = (await res.json()) as { ok: boolean; data: Product[] };
      if (data.ok) {
        const active = (data.data || []).filter((p) => p.status === "active");
        setProducts(active);
      }
    };
    load();
  }, []);

  const categories = useMemo(() => {
    const set = new Set(products.map((p) => p.category));
    return ["all", ...Array.from(set)];
  }, [products]);

  const sizes = useMemo(() => {
    const set = new Set(products.flatMap((p) => p.sizes));
    return ["all", ...Array.from(set)];
  }, [products]);

  const colors = useMemo(() => {
    const set = new Set(products.flatMap((p) => p.colors));
    return ["all", ...Array.from(set)];
  }, [products]);

  const filtered = useMemo(() => {
    const effectiveCategory =
      category === "all" || categories.includes(category) ? category : "all";
    const q = query.trim().toLowerCase();
    const min = minPrice ? Number(minPrice) : null;
    const max = maxPrice ? Number(maxPrice) : null;
    let list = products.filter((p) => {
      if (effectiveCategory !== "all" && p.category !== effectiveCategory) return false;
      if (size !== "all" && !p.sizes.includes(size)) return false;
      if (color !== "all" && !p.colors.includes(color)) return false;
      if (min !== null && p.price < min) return false;
      if (max !== null && p.price > max) return false;
      if (!q) return true;
      return [p.name, p.category, p.sizes.join(" "), p.colors.join(" "), p.sku]
        .some((v) => v.toLowerCase().includes(q));
    });
    if (sort === "termurah") list = [...list].sort((a, b) => a.price - b.price);
    if (sort === "termahal") list = [...list].sort((a, b) => b.price - a.price);
    if (sort === "terbaru") list = [...list].sort((a, b) => b.id - a.id);
    return list;
  }, [products, query, category, categories, size, color, minPrice, maxPrice, sort]);

  return (
    <div className="p-10">
      <h2 className="text-2xl font-bold">Daftar Produk BLESSTORE</h2>

      <div className="mt-6 flex flex-wrap items-center gap-3">
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Cari produk..."
          className="w-56 rounded-xl border border-slate-200 px-4 py-2 text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500"
        />
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="rounded-xl border border-slate-200 px-4 py-2 text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500"
        >
          {categories.map((cat) => (
            <option key={cat} value={cat}>
              {cat === "all" ? "Semua Kategori" : cat}
            </option>
          ))}
        </select>
        <select
          value={size}
          onChange={(e) => setSize(e.target.value)}
          className="rounded-xl border border-slate-200 px-4 py-2 text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500"
        >
          {sizes.map((s) => (
            <option key={s} value={s}>
              {s === "all" ? "Semua Ukuran" : s}
            </option>
          ))}
        </select>
        <select
          value={color}
          onChange={(e) => setColor(e.target.value)}
          className="rounded-xl border border-slate-200 px-4 py-2 text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500"
        >
          {colors.map((c) => (
            <option key={c} value={c}>
              {c === "all" ? "Semua Warna" : c}
            </option>
          ))}
        </select>
        <input
          type="number"
          value={minPrice}
          onChange={(e) => setMinPrice(e.target.value)}
          placeholder="Harga min"
          className="w-28 rounded-xl border border-slate-200 px-4 py-2 text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500"
        />
        <input
          type="number"
          value={maxPrice}
          onChange={(e) => setMaxPrice(e.target.value)}
          placeholder="Harga max"
          className="w-28 rounded-xl border border-slate-200 px-4 py-2 text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500"
        />
        <select
          value={sort}
          onChange={(e) => setSort(e.target.value)}
          className="rounded-xl border border-slate-200 px-4 py-2 text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500"
        >
          <option value="terbaru">Terbaru</option>
          <option value="termurah">Termurah</option>
          <option value="termahal">Termahal</option>
        </select>
      </div>

      <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {filtered.map((product) => (
          (() => {
            const basePrice = Number(product.price) || 0;
            const promo = Number(product.promoPrice ?? 0);
            const currentPrice = promo > 0 && promo < basePrice
              ? promo
              : product.discount > 0
              ? Math.max(0, basePrice - Math.floor((basePrice * product.discount) / 100))
              : basePrice;
            const showOriginalPrice = currentPrice > 0 && currentPrice < basePrice;
            return (
          <a
            key={product.id}
            href={`/products/${product.id}`}
            className="block rounded-2xl border border-slate-200 bg-white p-4 text-slate-900 shadow-sm"
          >
            <div className="h-48 w-full overflow-hidden rounded-xl bg-slate-100">
              {product.image ? (
                <Image src={product.image} alt={product.name} width={800} height={600} className="h-full w-full object-contain p-2" unoptimized />
              ) : (
                <div className="h-full w-full bg-slate-200" />
              )}
            </div>
            <div className="mt-4">
              <p className="text-xs uppercase tracking-widest text-slate-500">{product.category}</p>
              <h3 className="mt-1 text-base font-semibold">{product.name}</h3>
              <p className="mt-2 text-sm font-semibold text-slate-900">
                Rp {currentPrice.toLocaleString("id-ID")}
                {showOriginalPrice ? (
                  <span className="ml-2 text-xs font-medium text-rose-600 line-through">
                    Rp {product.price.toLocaleString("id-ID")}
                  </span>
                ) : product.discount > 0 ? (
                  <span className="ml-2 text-xs text-rose-500">-{product.discount}%</span>
                ) : null}
              </p>
              <div className="mt-2 flex flex-wrap gap-2 text-xs text-slate-500">
                {product.sku && <span>SKU: {product.sku}</span>}
                <span>Stok: {product.stock}</span>
              </div>
              <div className="mt-3 flex flex-wrap gap-2 text-xs text-slate-500">
                {product.sizes.length > 0 && <span>Ukuran: {product.sizes.join(", ")}</span>}
                {product.colors.length > 0 && <span>Warna: {product.colors.join(", ")}</span>}
              </div>
            </div>
          </a>
            );
          })()
        ))}
      </div>

      {filtered.length === 0 && (
        <div className="mt-6 rounded-xl border border-dashed border-slate-200 bg-white p-4 text-sm text-slate-500">
          Belum ada produk aktif. Tambahkan produk dari dashboard admin.
        </div>
      )}
    </div>
  );
}

export default function Products() {
  return (
    <Suspense fallback={<div className="p-10 text-sm text-slate-500">Memuat produk...</div>}>
      <ProductsContent />
    </Suspense>
  );
}
