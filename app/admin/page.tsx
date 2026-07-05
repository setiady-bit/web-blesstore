"use client";

import { FormEvent, useEffect, useMemo, useRef, useState } from "react";
import NextImage from "next/image";
import AdminOrdersPage from "./orders/page";
import AdminPaymentsPage from "./payments/page";
import AdminReportsPage from "./reports/page";

type StatCard = {
  label: string;
  value: string;
  change: string;
};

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

type LowStockNotification = {
  productId: number;
  productName: string;
  category: string;
  variantLabel: string;
  stock: number;
  threshold: number;
};

type AdminOrderSummary = {
  newOrders: number;
  processingOrders: number;
  completedOrders: number;
  revenue: number;
};

type Section = "home" | "products" | "orders" | "payments" | "reports";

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

export default function AdminDashboardPage() {
  const [allowed, setAllowed] = useState<boolean | null>(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [currentSection, setCurrentSection] = useState<Section>("home");
  const [initialOrderStatusFilter, setInitialOrderStatusFilter] = useState<"all" | "pending" | "paid" | "processing" | "shipped" | "completed" | "cancelled">("all");
  const [orderSummary, setOrderSummary] = useState<AdminOrderSummary>({
    newOrders: 0,
    processingOrders: 0,
    completedOrders: 0,
    revenue: 0,
  });

  // Product states
  const [products, setProducts] = useState<Product[]>([]);
  const [form, setForm] = useState({ ...emptyForm });
  const [editingId, setEditingId] = useState<number | null>(null);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(false);
  const [imagePending, setImagePending] = useState(false);
  const [message, setMessage] = useState<{ type: "error" | "success"; text: string } | null>(null);
  const [toasts, setToasts] = useState<Array<{ id: number; type: "error" | "success"; text: string }>>([]);
  const toastIdRef = useRef(1);

  const [notifications, setNotifications] = useState<LowStockNotification[]>([]);
  const [loadingStock, setLoadingStock] = useState(true);
  const [stockMessage, setStockMessage] = useState<string | null>(null);

  const isActive = (section: Section) => currentSection === section;
  const navButtonBase = "flex min-h-12 w-full items-center gap-3 rounded-xl px-4 py-3 text-left leading-tight";
  const navIconClass = "size-4 shrink-0";
  const navLabelClass = "min-w-0 flex-1 whitespace-nowrap";
  const buttonClass = (section: Section, base: string) =>
    `${base} ${
      isActive(section)
        ? "bg-indigo-600 text-white"
        : "text-slate-600 hover:bg-slate-100"
    }`;

  const formatRupiah = (value: number) => {
    if (value >= 1_000_000_000) return `Rp ${(value / 1_000_000_000).toLocaleString("id-ID", { maximumFractionDigits: 1 })} miliar`;
    if (value >= 1_000_000) return `Rp ${(value / 1_000_000).toLocaleString("id-ID", { maximumFractionDigits: 1 })} juta`;
    if (value >= 1_000) return `Rp ${(value / 1_000).toLocaleString("id-ID", { maximumFractionDigits: 1 })} ribu`;
    return `Rp ${value.toLocaleString("id-ID")}`;
  };

  useEffect(() => {
    const t = window.setTimeout(() => {
      const raw = localStorage.getItem("adminSession");
      if (!raw) {
        setAllowed(false);
        window.location.href = "/admin/login";
        return;
      }
      try {
        const parsed = JSON.parse(raw) as { expiresAt?: number };
        if (!parsed.expiresAt || Date.now() > parsed.expiresAt) {
          localStorage.removeItem("adminSession");
          setAllowed(false);
          window.location.href = "/admin/login";
          return;
        }
        setAllowed(true);
      } catch (err) {
        console.error("[admin] session parse error", err);
        localStorage.removeItem("adminSession");
        setAllowed(false);
        window.location.href = "/admin/login";
      }
    }, 0);
    return () => window.clearTimeout(t);
  }, []);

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
        console.error("[admin] load error", err);
        const text = err instanceof Error ? err.message : "Gagal memuat produk";
        pushToast("error", text);
      }
    };
    load();
  }, []);

  useEffect(() => {
    const loadOrderSummary = async () => {
      try {
        const res = await fetch("/api/admin/orders?pageSize=5", { cache: "no-store" });
        const data = (await res.json()) as {
          ok: boolean;
          message?: string;
          summary?: AdminOrderSummary;
        };
        if (!res.ok || !data.ok) throw new Error(data.message || "Gagal memuat ringkasan pesanan");
        if (data.summary) setOrderSummary(data.summary);
      } catch (err) {
        console.error("[admin] summary load error", err);
      }
    };

    void loadOrderSummary();
  }, []);

  const loadStock = async () => {
    setLoadingStock(true);
    setStockMessage(null);
    try {
      const res = await fetch("/api/admin/stock", { cache: "no-store" });
      const data = (await res.json()) as {
        ok: boolean;
        message?: string;
        notifications: LowStockNotification[];
      };
      if (!res.ok || !data.ok) throw new Error(data.message || "Gagal memuat data stok");

      setNotifications(data.notifications || []);
    } catch (err) {
      setStockMessage(err instanceof Error ? err.message : "Gagal memuat data stok");
    } finally {
      setLoadingStock(false);
    }
  };

  useEffect(() => {
    void loadStock();
  }, []);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return products;
    return products.filter((p) =>
      [p.name, p.category, p.sizes.join(" "), p.colors.join(" ")].some((v) => v.toLowerCase().includes(q))
    );
  }, [products, search]);

  const totals = useMemo(() => {
    const lowCount = notifications.length;
    return { lowCount };
  }, [notifications]);

  const dashboardStats: StatCard[] = useMemo(
    () => [
      { label: "Pesanan Baru", value: String(orderSummary.newOrders), change: "Buka pesanan masuk" },
      { label: "Pendapatan", value: formatRupiah(orderSummary.revenue), change: "Lihat laporan" },
      { label: "Produk Aktif", value: String(products.filter((product) => product.status === "active").length), change: "Kelola produk" },
      { label: "Stok Menipis", value: String(totals.lowCount), change: "Cek stok rendah" },
    ],
    [orderSummary, products, totals.lowCount]
  );

  const openDashboardStat = (label: string) => {
    if (label === "Pesanan Baru") {
      setInitialOrderStatusFilter("pending");
      setCurrentSection("orders");
      return;
    }
    if (label === "Pendapatan") {
      setCurrentSection("reports");
      return;
    }
    if (label === "Produk Aktif") {
      setCurrentSection("products");
      return;
    }
  };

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
        console.error("[admin] save error", err);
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
        setProducts((prev) => prev.filter((p) => p.id !== id));
        const res = await fetch("/api/products", {
          method: "DELETE",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ id }),
        });
        const data = (await res.json()) as { ok: boolean; message?: string };
        if (!res.ok || !data.ok) {
          if (res.status === 404) {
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
        console.error("[admin] delete error", err);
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
      console.error("[admin] image read error", err);
      const text = err instanceof Error ? err.message : "Gagal membaca file foto.";
      pushToast("error", text);
    } finally {
      setImagePending(false);
    }
  };

  const logout = () => {
    localStorage.removeItem("adminSession");
    window.location.href = "/admin/login";
  };

  if (allowed !== true) return null;

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <div className="flex min-h-screen">
        {/* Desktop sidebar */}
        <aside className="hidden w-72 flex-col border-r border-slate-200 bg-white px-5 py-8 lg:flex">
          <div className="flex items-center gap-3">
            <span className="inline-flex h-10 w-10 items-center justify-center rounded-2xl bg-indigo-600 text-white font-semibold">
              B
            </span>
            <div>
              <p className="text-xs uppercase tracking-[0.2em] text-slate-400">Sidebar</p>
              <p className="text-base font-semibold">BLESSTORE</p>
            </div>
          </div>
          <div className="my-6 h-px bg-slate-200" />
          <nav className="space-y-2 text-sm">
            <button
              type="button"
              onClick={() => setCurrentSection("home")}
              className={buttonClass("home", navButtonBase)}
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className={navIconClass}>
                <path d="M3 10.5 12 3l9 7.5v9a1.5 1.5 0 0 1-1.5 1.5H4.5A1.5 1.5 0 0 1 3 19.5z" strokeLinecap="round" strokeLinejoin="round" />
                <path d="M9 21V12h6v9" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              <span className={navLabelClass}>Home</span>
            </button>
            <button
              type="button"
              onClick={() => setCurrentSection("products")}
              className={buttonClass("products", navButtonBase)}
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className={navIconClass}>
                <path d="M6 8l6-4 6 4-6 4-6-4z" strokeLinecap="round" strokeLinejoin="round" />
                <path d="M6 8v8l6 4 6-4V8" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              <span className={navLabelClass}>Manajemen Produk</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setInitialOrderStatusFilter("all");
                setCurrentSection("orders");
              }}
              className={buttonClass("orders", navButtonBase)}
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className={navIconClass}>
                <path d="M7 7h10M7 12h10M7 17h6" strokeLinecap="round" strokeLinejoin="round" />
                <path d="M5 3h14v18H5z" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              <span className={navLabelClass}>Manajemen Pesanan</span>
            </button>
            <button
              type="button"
              onClick={() => setCurrentSection("payments")}
              className={buttonClass("payments", navButtonBase)}
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className={navIconClass}>
                <path d="M3 7h18v10H3z" strokeLinecap="round" strokeLinejoin="round" />
                <path d="M3 11h18" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              <span className={navLabelClass}>Manajemen Pembayaran</span>
            </button>
            <button
              type="button"
              onClick={() => setCurrentSection("reports")}
              className={buttonClass("reports", navButtonBase)}
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className={navIconClass}>
                <path d="M4 19V5M9 19V9M14 19V13M19 19V7" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              <span className={navLabelClass}>Laporan & Statistik</span>
            </button>
          </nav>
          <div className="mt-auto">
            <div className="my-6 h-px bg-slate-200" />
            <button
              type="button"
              onClick={logout}
              className="w-full rounded-xl border border-slate-200 px-4 py-3 text-xs font-semibold uppercase tracking-widest text-slate-600 hover:text-slate-900"
            >
              Logout
            </button>
          </div>
        </aside>

        <div className="flex-1">
          <div className="border-b border-slate-200 bg-white">
            <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-5">
              <div>
                <p className="text-xs uppercase tracking-[0.2em] text-slate-500">Admin Panel</p>
                <h1 className="mt-1 text-lg font-semibold tracking-wide">Dashboard Admin</h1>
              </div>
              <button
                type="button"
                className="rounded-md p-2 text-slate-500 hover:bg-slate-100 lg:hidden"
                aria-label="Open sidebar"
                onClick={() => setSidebarOpen(true)}
              >
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="size-6">
                  <path d="M3.75 6.75h16.5M3.75 12h16.5m-16.5 5.25h16.5" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </button>
              <button
                type="button"
                onClick={logout}
                className="rounded-full border border-slate-200 px-4 py-2 text-xs font-semibold uppercase tracking-widest text-slate-600 hover:text-slate-900 lg:hidden"
              >
                Logout
              </button>
            </div>
          </div>

          <main className="mx-auto max-w-7xl px-6 py-8">
            {currentSection === "home" && (
              <div className="space-y-6">
                <section className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
                  {dashboardStats.map((stat) => (
                    <button
                      key={stat.label}
                      type="button"
                      onClick={() => openDashboardStat(stat.label)}
                      className="rounded-2xl border border-slate-200 bg-white p-6 text-left shadow-sm transition hover:-translate-y-0.5 hover:border-indigo-200 hover:shadow-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    >
                      <p className="text-xs uppercase tracking-[0.2em] text-slate-400">{stat.label}</p>
                      <div className="mt-4 flex items-baseline justify-between">
                        <span className="text-2xl font-semibold">{stat.value}</span>
                        <span className="text-xs font-semibold text-indigo-600">{stat.change}</span>
                      </div>
                    </button>
                  ))}
                </section>

                <section className="rounded-2xl border border-amber-200 bg-amber-50 p-5 shadow-sm">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <h2 className="text-base font-semibold text-amber-900">Stok Menipis</h2>
                      <p className="mt-1 text-sm text-amber-700">
                        Notifikasi produk yang stok variannya sudah berada di bawah batas aman.
                      </p>
                    </div>
                    <span className="rounded-full bg-white px-3 py-1 text-xs font-semibold text-amber-800">
                      {totals.lowCount} notifikasi
                    </span>
                  </div>

                  <div className="mt-4">
                    {loadingStock ? (
                      <p className="text-sm text-amber-700">Memuat notifikasi stok...</p>
                    ) : stockMessage ? (
                      <p className="text-sm text-rose-600">{stockMessage}</p>
                    ) : notifications.length === 0 ? (
                      <p className="text-sm text-amber-700">Semua stok varian masih aman.</p>
                    ) : (
                      <div className="grid gap-2 md:grid-cols-2">
                        {notifications.slice(0, 12).map((n, idx) => (
                          <div
                            key={`${n.productId}-${n.variantLabel}-${idx}`}
                            className="rounded-xl border border-amber-200 bg-white px-4 py-3 text-sm text-slate-700"
                          >
                            <p className="font-semibold text-slate-900">{n.productName}</p>
                            <p className="mt-1 text-xs text-slate-500">
                              {n.category} - {n.variantLabel} - stok {n.stock}, batas {n.threshold}
                            </p>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </section>
              </div>
            )}

            {currentSection === "products" && (
              <div className="space-y-6">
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
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <h2 className="text-2xl font-semibold text-slate-900">Manajemen Produk</h2>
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
                        ? "rounded-xl border border-rose-200 bg-rose-50 px-4 py-2 text-sm text-rose-600"
                        : "rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2 text-sm text-emerald-600"
                    }
                  >
                    {message.text}
                  </div>
                )}

                <div className="grid gap-6 lg:grid-cols-[1.1fr_1.4fr]">
                  <form onSubmit={onSubmit} className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                    <h3 className="text-base font-semibold text-slate-900">
                      {editingId ? "Edit Produk" : "Tambah Produk"}
                    </h3>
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
                        className="rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold uppercase tracking-widest text-white disabled:opacity-50"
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
                    <h3 className="text-base font-semibold text-slate-900">Daftar Produk</h3>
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
            )}

            {currentSection === "orders" && (
              <AdminOrdersPage embedded initialStatusFilter={initialOrderStatusFilter} />
            )}

            {currentSection === "payments" && (
              <AdminPaymentsPage embedded />
            )}

            {currentSection === "reports" && (
              <AdminReportsPage embedded />
            )}
          </main>
        </div>
      </div>

      {/* Mobile sidebar */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-40 bg-black/40 lg:hidden" onClick={() => setSidebarOpen(false)}>
          <div
            className="absolute left-0 top-0 h-full w-72 bg-white px-6 py-8"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-2xl bg-indigo-600 text-white font-semibold">
                  B
                </span>
                <div>
                  <p className="text-xs uppercase tracking-[0.2em] text-slate-400">Sidebar</p>
                  <p className="text-base font-semibold">BLESSTORE</p>
                </div>
              </div>
              <button
                type="button"
                aria-label="Close sidebar"
                className="rounded-md p-2 text-slate-500 hover:bg-slate-100"
                onClick={() => setSidebarOpen(false)}
              >
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="size-5">
                  <path d="M6 18 18 6M6 6l12 12" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </button>
            </div>
            <div className="my-6 h-px bg-slate-200" />
            <nav className="space-y-2 text-sm">
              <button
                type="button"
                onClick={() => {
                  setCurrentSection("home");
                  setSidebarOpen(false);
                }}
                className={buttonClass("home", navButtonBase)}
              >
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className={navIconClass}>
                  <path d="M3 10.5 12 3l9 7.5v9a1.5 1.5 0 0 1-1.5 1.5H4.5A1.5 1.5 0 0 1 3 19.5z" strokeLinecap="round" strokeLinejoin="round" />
                  <path d="M9 21V12h6v9" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
                <span className={navLabelClass}>Home</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setCurrentSection("products");
                  setSidebarOpen(false);
                }}
                className={buttonClass("products", navButtonBase)}
              >
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className={navIconClass}>
                  <path d="M6 8l6-4 6 4-6 4-6-4z" strokeLinecap="round" strokeLinejoin="round" />
                  <path d="M6 8v8l6 4 6-4V8" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
                <span className={navLabelClass}>Manajemen Produk</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setInitialOrderStatusFilter("all");
                  setCurrentSection("orders");
                  setSidebarOpen(false);
                }}
                className={buttonClass("orders", navButtonBase)}
              >
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className={navIconClass}>
                  <path d="M7 7h10M7 12h10M7 17h6" strokeLinecap="round" strokeLinejoin="round" />
                  <path d="M5 3h14v18H5z" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
                <span className={navLabelClass}>Manajemen Pesanan</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setCurrentSection("payments");
                  setSidebarOpen(false);
                }}
                className={buttonClass("payments", navButtonBase)}
              >
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className={navIconClass}>
                  <path d="M3 7h18v10H3z" strokeLinecap="round" strokeLinejoin="round" />
                  <path d="M3 11h18" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
                <span className={navLabelClass}>Manajemen Pembayaran</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setCurrentSection("reports");
                  setSidebarOpen(false);
                }}
                className={buttonClass("reports", navButtonBase)}
              >
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className={navIconClass}>
                  <path d="M4 19V5M9 19V9M14 19V13M19 19V7" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
                <span className={navLabelClass}>Laporan & Statistik</span>
              </button>
            </nav>
            <div className="mt-6">
              <button
                type="button"
                onClick={logout}
                className="w-full rounded-xl border border-slate-200 px-4 py-3 text-xs font-semibold uppercase tracking-widest text-slate-600 hover:text-slate-900"
              >
                Logout
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
