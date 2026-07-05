"use client";

import Link from "next/link";
import NextImage from "next/image";
import { FormEvent, useEffect, useMemo, useRef, useState } from "react";

type ProductStatus = "active" | "inactive";

type Product = {
  id: number;
  name: string;
  category: string;
  price: number;
  promoPrice?: number | null;
  discount: number;
  status: ProductStatus;
  sizes: string[];
  colors: string[];
  image: string;
  description: string;
  sku: string;
  stock: number;
  sizeStockSummary?: Record<string, number>;
};

const emptyForm = {
  name: "",
  category: "",
  price: "",
  promoPrice: "",
  discount: "",
  status: "active" as ProductStatus,
  sizes: "",
  sizeStocks: "",
  colors: "",
  image: "",
  description: "",
  sku: "",
  stock: "",
};

export default function AdminProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [form, setForm] = useState({ ...emptyForm });
  const [editingId, setEditingId] = useState<number | null>(null);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(false);
  const [imagePending, setImagePending] = useState(false);
  const [message, setMessage] = useState<{ type: "error" | "success"; text: string } | null>(null);
  const [toasts, setToasts] = useState<Array<{ id: number; type: "error" | "success"; text: string }>>([]);
  const toastIdRef = useRef(1);

  const pushToast = (type: "error" | "success", text: string) => {
    const id = toastIdRef.current++;
    setToasts((prev) => [...prev, { id, type, text }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4000);
  };

  useEffect(() => {
    const load = async () => {
      try {
        const res = await fetch("/api/products", { cache: "no-store" });
        const data = (await res.json()) as { ok: boolean; message?: string; data: Product[] };
        if (!res.ok || !data.ok) {
          throw new Error(data.message || "Gagal memuat produk");
        }
        setProducts(data.data || []);
      } catch (err) {
        console.error("[admin/products] load error", err);
        const text = err instanceof Error ? err.message : "Gagal memuat produk";
        setMessage({ type: "error", text });
        pushToast("error", text);
      }
    };
    load();
  }, []);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return products;
    return products.filter((p) =>
      [p.name, p.category, p.sizes.join(" "), p.colors.join(" ")].some((v) => v.toLowerCase().includes(q))
    );
  }, [products, search]);

  const resetForm = () => {
    setForm({ ...emptyForm });
    setEditingId(null);
  };

  const onSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (loading) return;
    setMessage(null);
    const sizes = form.sizes
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    const colors = form.colors
      .split(",")
      .map((c) => c.trim())
      .filter(Boolean);
    const sizeStocks = form.sizeStocks
      .split(",")
      .map((part) => part.trim())
      .filter(Boolean)
      .reduce<Record<string, number>>((acc, part) => {
        const [rawSize, rawStock] = part.split(":").map((v) => v.trim());
        if (!rawSize) return acc;
        const nextStock = Math.max(0, Number(rawStock || 0));
        acc[rawSize] = Number.isFinite(nextStock) ? nextStock : 0;
        return acc;
      }, {});
    const price = Number(form.price) || 0;
    const promoPrice = form.promoPrice === "" ? null : Number(form.promoPrice) || null;
    const discount = Number(form.discount) || 0;
    const stock = Number(form.stock) || 0;

    if (!form.name || !form.category) return;
    if (imagePending) {
      setMessage({ type: "error", text: "Tunggu proses upload foto selesai." });
      return;
    }

    const payload = {
      name: form.name,
      category: form.category,
      price,
      promoPrice,
      discount,
      status: form.status,
      sizes,
      sizeStocks,
      colors,
      image: form.image,
      description: form.description,
      sku: form.sku,
      stock,
    };

    const run = async () => {
      setLoading(true);
      try {
        // Optimistic update for edit only (avoid duplicate on create)
        if (editingId !== null) {
          setProducts((prev) =>
            prev.map((p) =>
              p.id === editingId
                ? {
                    ...p,
                    name: payload.name,
                    category: payload.category,
                    price: payload.price,
                    promoPrice: payload.promoPrice,
                    discount: payload.discount,
                    status: payload.status,
                    sizes: payload.sizes,
                    colors: payload.colors,
                    image: payload.image,
                    sku: payload.sku,
                    stock: payload.stock,
                  }
                : p
            )
          );
        }

        const res = await (editingId !== null
          ? fetch(`/api/products/${editingId}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        })
          : fetch("/api/products", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        }));
        const data = (await res.json()) as { ok: boolean; message?: string; data?: Product | null };
        if (!res.ok || !data.ok) {
          throw new Error(data.message || "Gagal menyimpan produk");
        }
        if (data.data) {
          setProducts((prev) => {
            const exists = prev.some((p) => p.id === data.data!.id);
            if (exists) {
              return prev.map((p) => (p.id === data.data!.id ? data.data! : p));
            }
            return [data.data!, ...prev];
          });
        } else {
          const listRes = await fetch("/api/products", { cache: "no-store" });
          const list = (await listRes.json()) as { ok: boolean; data: Product[] };
          if (list.ok) setProducts(list.data || []);
        }
        const text = editingId !== null ? "Produk diperbarui" : "Produk ditambahkan";
        setMessage({ type: "success", text });
        pushToast("success", text);
        resetForm();
      } catch (err) {
        console.error("[admin/products] save error", err);
        const text = err instanceof Error ? err.message : "Gagal menyimpan produk";
        setMessage({ type: "error", text });
        pushToast("error", text);
      } finally {
        setLoading(false);
      }
    };

    run();
  };

  const onEdit = (product: Product) => {
    setEditingId(product.id);
    setForm({
      name: product.name,
      category: product.category,
      price: String(product.price),
      promoPrice: String(product.promoPrice ?? ""),
      discount: String(product.discount),
      status: product.status,
      sizes: product.sizes.join(", "),
      sizeStocks: Object.entries(product.sizeStockSummary || {})
        .map(([s, v]) => `${s}:${v}`)
        .join(", "),
      colors: product.colors.join(", "),
      image: product.image,
      description: product.description || "",
      sku: product.sku,
      stock: String(product.stock),
    });
  };

  const onDelete = (id: number) => {
    const run = async () => {
      setMessage(null);
      try {
        // Optimistic remove
        setProducts((prev) => prev.filter((p) => p.id !== id));
        const res = await fetch("/api/products", {
          method: "DELETE",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ id }),
        });
        const data = (await res.json()) as { ok: boolean; message?: string };
        if (!res.ok || !data.ok) {
          if (res.status === 404) {
            // If already deleted, just refresh list and show info
            const listRes = await fetch("/api/products", { cache: "no-store" });
            const list = (await listRes.json()) as { ok: boolean; data: Product[] };
            if (list.ok) setProducts(list.data || []);
            if (editingId === id) resetForm();
            setMessage({ type: "success", text: "Produk sudah terhapus" });
            pushToast("success", "Produk sudah terhapus");
            return;
          }
          throw new Error(data.message || "Gagal menghapus produk");
        }
        const listRes = await fetch("/api/products", { cache: "no-store" });
        const list = (await listRes.json()) as { ok: boolean; data: Product[] };
        if (list.ok) setProducts(list.data || []);
        if (editingId === id) resetForm();
        setMessage({ type: "success", text: "Produk dihapus" });
        pushToast("success", "Produk dihapus");
      } catch (err) {
        console.error("[admin/products] delete error", err);
        const text = err instanceof Error ? err.message : "Gagal menghapus produk";
        setMessage({ type: "error", text });
        pushToast("error", text);
      }
    };
    run();
  };

  const MAX_IMAGE_BYTES = 350 * 1024;
  const MAX_IMAGE_WIDTH = 1200;

  const compressImageToDataUrl = (file: File) =>
    new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => {
        const img = new Image();
        img.onload = () => {
          try {
            const scale = Math.min(1, MAX_IMAGE_WIDTH / img.width);
            const targetW = Math.round(img.width * scale);
            const targetH = Math.round(img.height * scale);
            const canvas = document.createElement("canvas");
            canvas.width = targetW;
            canvas.height = targetH;
            const ctx = canvas.getContext("2d");
            if (!ctx) throw new Error("Canvas tidak tersedia");
            ctx.drawImage(img, 0, 0, targetW, targetH);
            const dataUrl = canvas.toDataURL("image/jpeg", 0.7);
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

  const onImageUpload = async (file?: File | null) => {
    if (!file) return;
    setImagePending(true);
    try {
      const dataUrl = await compressImageToDataUrl(file);
      const approxBytes = Math.floor((dataUrl.length * 3) / 4);
      if (approxBytes > MAX_IMAGE_BYTES) {
        throw new Error("Ukuran foto terlalu besar setelah kompresi. Gunakan foto yang lebih kecil.");
      }
      setForm((prev) => ({ ...prev, image: dataUrl }));
    } catch (err) {
      console.error("[admin/products] image read error", err);
      const text = err instanceof Error ? err.message : "Gagal membaca file foto.";
      pushToast("error", text);
    } finally {
      setImagePending(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 px-6 py-8">
      <div className="fixed right-6 top-6 z-50 space-y-2">
        {toasts.map((toast) => (
          <div
            key={toast.id}
            className={
              toast.type === "error"
                ? "rounded-xl border border-rose-200 bg-rose-50 px-4 py-2 text-xs text-rose-600 shadow-sm"
                : "rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2 text-xs text-emerald-600 shadow-sm"
            }
          >
            {toast.text}
          </div>
        ))}
      </div>
      <div className="mx-auto max-w-6xl">
        <Link href="/admin" className="text-xs font-semibold uppercase tracking-widest text-indigo-600">
          ← Kembali ke Dashboard
        </Link>
        <div className="mt-4 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-semibold text-slate-900">Manajemen Produk</h1>
            <p className="mt-2 text-sm text-slate-500">
              Tambah, edit, hapus produk. Atur kategori, variasi, harga, diskon, dan status produk.
            </p>
          </div>
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari produk..."
            className="w-56 rounded-xl border border-slate-200 px-4 py-2 text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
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

        <div className="mt-8 grid gap-6 lg:grid-cols-[1.1fr_1.4fr]">
          <form onSubmit={onSubmit} className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="text-base font-semibold text-slate-900">
              {editingId ? "Edit Produk" : "Tambah Produk"}
            </h2>
            <div className="mt-4 grid gap-4">
              <div>
                <label className="text-xs font-semibold uppercase tracking-widest text-slate-500">Nama</label>
                <input
                  value={form.name}
                  onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                  className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-2 text-sm text-slate-700"
                  placeholder="Nama produk"
                  required
                />
              </div>
              <div>
                <label className="text-xs font-semibold uppercase tracking-widest text-slate-500">Kategori</label>
                <input
                  value={form.category}
                  onChange={(e) => setForm((p) => ({ ...p, category: e.target.value }))}
                  className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-2 text-sm text-slate-700"
                  placeholder="Kaos, Kemeja, Jaket"
                  required
                />
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="text-xs font-semibold uppercase tracking-widest text-slate-500">Harga</label>
                  <input
                    value={form.price}
                    onChange={(e) => setForm((p) => ({ ...p, price: e.target.value }))}
                    type="number"
                    min={0}
                    className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-2 text-sm text-slate-700"
                    placeholder="0"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold uppercase tracking-widest text-slate-500">Harga Promo</label>
                  <input
                    value={form.promoPrice}
                    onChange={(e) => setForm((p) => ({ ...p, promoPrice: e.target.value }))}
                    type="number"
                    min={0}
                    className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-2 text-sm text-slate-700"
                    placeholder="Kosongkan jika tidak promo"
                  />
                </div>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="text-xs font-semibold uppercase tracking-widest text-slate-500">Diskon (%)</label>
                  <input
                    value={form.discount}
                    onChange={(e) => setForm((p) => ({ ...p, discount: e.target.value }))}
                    type="number"
                    min={0}
                    max={100}
                    className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-2 text-sm text-slate-700"
                    placeholder="0"
                  />
                </div>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="text-xs font-semibold uppercase tracking-widest text-slate-500">SKU</label>
                  <input
                    value={form.sku}
                    onChange={(e) => setForm((p) => ({ ...p, sku: e.target.value }))}
                    className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-2 text-sm text-slate-700"
                    placeholder="SKU-001"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold uppercase tracking-widest text-slate-500">Stok</label>
                  <input
                    value={form.stock}
                    onChange={(e) => setForm((p) => ({ ...p, stock: e.target.value }))}
                    type="number"
                    min={0}
                    className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-2 text-sm text-slate-700"
                    placeholder="0"
                  />
                </div>
              </div>
              <div>
                <label className="text-xs font-semibold uppercase tracking-widest text-slate-500">
                  Variasi Ukuran
                </label>
                <input
                  value={form.sizes}
                  onChange={(e) => setForm((p) => ({ ...p, sizes: e.target.value }))}
                  className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-2 text-sm text-slate-700"
                  placeholder="S, M, L, XL"
                />
              </div>
              <div>
                <label className="text-xs font-semibold uppercase tracking-widest text-slate-500">
                  Stok per Ukuran
                </label>
                <input
                  value={form.sizeStocks}
                  onChange={(e) => setForm((p) => ({ ...p, sizeStocks: e.target.value }))}
                  className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-2 text-sm text-slate-700"
                  placeholder="L:10, XL:11, M:5"
                />
              </div>
              <div>
                <label className="text-xs font-semibold uppercase tracking-widest text-slate-500">
                  Variasi Warna
                </label>
                <input
                  value={form.colors}
                  onChange={(e) => setForm((p) => ({ ...p, colors: e.target.value }))}
                  className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-2 text-sm text-slate-700"
                  placeholder="Hitam, Putih, Navy"
                />
              </div>
              <div>
                <label className="text-xs font-semibold uppercase tracking-widest text-slate-500">
                  Deskripsi
                </label>
                <textarea
                  value={form.description}
                  onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
                  className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-2 text-sm text-slate-700"
                  placeholder="Deskripsi produk"
                  rows={3}
                />
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="text-xs font-semibold uppercase tracking-widest text-slate-500">
                    Status
                  </label>
                  <select
                    value={form.status}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, status: e.target.value as ProductStatus }))
                    }
                    className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-2 text-sm text-slate-700"
                  >
                    <option value="active">Aktif</option>
                    <option value="inactive">Nonaktif</option>
                  </select>
                </div>
                <div>
                  <label className="text-xs font-semibold uppercase tracking-widest text-slate-500">
                    Foto Produk
                  </label>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => onImageUpload(e.target.files?.[0])}
                    className="mt-2 w-full rounded-xl border border-slate-200 px-3 py-2 text-xs text-slate-600"
                  />
                </div>
              </div>
              <div>
                <label className="text-xs font-semibold uppercase tracking-widest text-slate-500">
                  URL Foto (opsional)
                </label>
                <input
                  value={form.image}
                  onChange={(e) => setForm((p) => ({ ...p, image: e.target.value }))}
                  className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-2 text-sm text-slate-700"
                  placeholder="https://..."
                />
              </div>
            </div>
            <div className="mt-6 flex flex-wrap gap-3">
              <button
                type="submit"
                className="rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold uppercase tracking-widest text-white"
                disabled={loading}
              >
                {loading ? "Memproses..." : editingId ? "Simpan" : "Tambah"}
              </button>
              <button
                type="button"
                onClick={resetForm}
                className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold uppercase tracking-widest text-slate-600"
              >
                Reset
              </button>
            </div>
          </form>

          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="text-base font-semibold text-slate-900">Daftar Produk</h2>
            <div className="mt-4 space-y-4">
              {filtered.map((product) => (
                <div
                  key={product.id}
                  className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-100 bg-slate-50 px-4 py-3"
                >
                  <div className="flex items-center gap-3">
                    <div className="h-14 w-14 overflow-hidden rounded-lg bg-white">
                      {product.image ? (
                        <NextImage src={product.image} alt={product.name} width={56} height={56} className="h-full w-full object-cover" unoptimized />
                      ) : (
                        <div className="h-full w-full bg-slate-200" />
                      )}
                    </div>
                    <div>
                      <p className="text-sm font-semibold">{product.name}</p>
                      <p className="text-xs text-slate-500">{product.category}</p>
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-3 text-xs text-slate-600">
                    <span>Rp {product.price.toLocaleString("id-ID")}</span>
                    {product.promoPrice ? <span>Promo Rp {Number(product.promoPrice).toLocaleString("id-ID")}</span> : null}
                    <span>{product.discount}% off</span>
                    <span className={product.status === "active" ? "text-emerald-600" : "text-rose-500"}>
                      {product.status === "active" ? "Aktif" : "Nonaktif"}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => onEdit(product)}
                      className="rounded-full border border-slate-200 px-3 py-1 text-xs font-semibold uppercase tracking-widest text-slate-600"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => onDelete(product.id)}
                      className="rounded-full border border-rose-200 px-3 py-1 text-xs font-semibold uppercase tracking-widest text-rose-500"
                    >
                      Hapus
                    </button>
                  </div>
                </div>
              ))}
              {filtered.length === 0 && (
                <div className="rounded-xl border border-dashed border-slate-200 bg-white p-4 text-sm text-slate-500">
                  Produk belum ada. Tambahkan produk baru di form.
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
