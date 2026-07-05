"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { addToCart as addItemToCart } from "../lib/cart";

// ── Fake Data ──────────────────────────────────────────
type Product = {
  id: number;
  name: string;
  category?: string;
  price: number;
  promoPrice?: number | null;
  tag: string | null;
  badge: string | null;
  discount?: number;
  image?: string;
};

const products: Product[] = [
  { id: 1, name: "Classic Oversized Hoodie", category: "Hoodie", price: 389000, tag: "Bestseller", badge: "#c9a96e" },
  { id: 2, name: "Slim Fit Chinos", category: "Celana", price: 549000, tag: "New", badge: "#fff" },
  { id: 3, name: "Leather Jacket", category: "Jacket", price: 1290000, tag: "Limited", badge: "#c9a96e" },
  { id: 4, name: "Minimal White Tee", category: "T-Shirt", price: 189000, tag: null, badge: null },
  { id: 5, name: "jogger Pants", category: "Celana", price: 429000, tag: "New", badge: "#fff" },
  { id: 6, name: "Wool Blend Coat", category: "Outerwear", price: 1890000, tag: "Premium", badge: "#c9a96e" },
  { id: 7, name: "Canvas Sneakers", category: "Sepatu", price: 699000, tag: null, badge: null },
  { id: 8, name: "Denim Jacket", category: "Jacket", price: 875000, tag: "Sale", badge: "#e74c3c" },
];

const formatPrice = (p: number) => "Rp " + p.toLocaleString("id-ID");

// ── Animated Counter Hook ──────────────────────────────
function useCounter(end: number, duration = 1200) {
  const [val, setVal] = useState<number>(0);
  const ref = useRef<HTMLDivElement | null>(null);
  useEffect(() => {
    const obs = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      obs.disconnect();
      let start: number | null = null;
      const step = (ts: number) => {
        if (start === null) start = ts;
        const p = Math.min((ts - start) / duration, 1);
        setVal(Math.round(p * end));
        if (p < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    }, { threshold: 0.3 });
    if (ref.current) obs.observe(ref.current);
    return () => obs.disconnect();
  }, [end, duration]);
  return { val, ref };
}

// ── Components ──────────────────────────────────────────
type StatItemProps = { number: number; suffix: string; label: string };

const StatItem = ({ number, suffix, label }: StatItemProps) => {
  const { val, ref } = useCounter(number);
  return (
    <div className="stat-item" ref={ref}>
      <span className="stat-number">{val}{suffix}</span>
      <span className="stat-label">{label}</span>
    </div>
  );
};

type UiProduct = {
  id: number;
  name: string;
  category?: string;
  price: number;
  promoPrice?: number | null;
  tag: string | null;
  badge: string | null;
  image?: string;
  discount?: number;
};

const ProductCard = ({ product, onAddCart }: { product: UiProduct; onAddCart: (product: UiProduct) => void }) => {
  const [hovered, setHovered] = useState(false);
  const badgeColor = product.badge ?? undefined;
  const isSaleBadge = product.badge === "#e74c3c";
  const normalizedPromo = Number(product.promoPrice ?? 0);
  const hasPromo = Number.isFinite(normalizedPromo) && normalizedPromo > 0 && normalizedPromo < product.price;
  const displayPrice = hasPromo ? normalizedPromo : product.price;
  return (
    <div
      className={`product-card ${hovered ? "hovered" : ""}`}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      <div className="product-img-wrap">
        <Link href={`/products/${product.id}`} className="product-img-link" aria-label={`Lihat detail ${product.name}`}>
          {product.image ? (
            <Image src={product.image} alt={product.name} width={800} height={1000} className="product-img-placeholder" unoptimized />
          ) : (
            <div className="product-img-placeholder" />
          )}
        </Link>
        {product.tag && (
          <span
            className="product-tag"
            style={{
              background: isSaleBadge ? "#e74c3c" : "rgba(10,10,10,0.85)",
              color: isSaleBadge ? "#fff" : badgeColor,
            }}
          >
            {product.tag}
          </span>
        )}
        <div className={`product-quick-actions ${hovered ? "visible" : ""}`}>
          <button className="quick-btn" type="button" onClick={() => onAddCart(product)}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/><path d="M1 1h4l2.68 13.39a2 2 0 002 1.61h9.72a2 2 0 002-1.61L23 6H6"/></svg>
          </button>
          <button className="quick-btn heart-btn">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M20.84 4.61a5.5 5.5 0 00-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 00-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 000-7.78z"/></svg>
          </button>
        </div>
      </div>
      <div className="product-info">
        <h4 className="product-name">{product.name}</h4>
        <p className="product-price-row">
          <span className="product-price">{formatPrice(displayPrice)}</span>
          {hasPromo ? <span className="product-price-original">{formatPrice(product.price)}</span> : null}
        </p>
        <Link href={`/products/${product.id}`} className="detail-inline-link">Lihat Detail</Link>
      </div>
    </div>
  );
};

// ── Main Page ───────────────────────────────────────────
export default function Home() {
  const [heroIdx, setHeroIdx] = useState(0);
  const [liveProducts, setLiveProducts] = useState<UiProduct[] | null>(null);
  const [query, setQuery] = useState("");

  useEffect(() => {
    const t = setInterval(() => setHeroIdx((i) => (i + 1) % 3), 5000);
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    const load = async () => {
      try {
        const res = await fetch("/api/products", { cache: "no-store" });
        const data = (await res.json()) as {
          ok: boolean;
          data: Array<{
            id: number;
            name: string;
            category: string;
            price: number;
            promoPrice?: number | null;
            discount: number;
            status: "active" | "inactive";
            image: string;
          }>;
        };
        if (data.ok) {
          const mapped = data.data
            .filter((p) => p.status === "active")
            .map((p) => ({
              id: p.id,
              name: p.name,
              category: p.category,
              price: Number(p.price),
              promoPrice: p.promoPrice != null ? Number(p.promoPrice) : null,
              discount: p.discount || 0,
              tag: p.promoPrice && p.promoPrice > 0 ? "Promo" : "New",
              badge: p.promoPrice && p.promoPrice > 0 ? "#e74c3c" : "#fff",
              image: p.image || undefined,
            }));
          setLiveProducts(mapped);
        }
      } catch {
        setLiveProducts(null);
      }
    };
    load();
  }, []);

  const displayProducts = liveProducts && liveProducts.length > 0 ? liveProducts : products;
  const categoryColors = ["#2a2a2a", "#1f1f1f", "#252525", "#1a1a1a", "#303030", "#222"];
  const homeCategories = useMemo(() => {
    const countMap = new Map<string, number>();
    const imageMap = new Map<string, string>();
    for (const p of displayProducts) {
      const key = (p.category || "Lainnya").trim() || "Lainnya";
      countMap.set(key, (countMap.get(key) || 0) + 1);
      if (p.image && !imageMap.has(key)) {
        imageMap.set(key, p.image);
      }
    }
    return Array.from(countMap.entries())
      .map(([name, count]) => ({ name, count, image: imageMap.get(name) || "" }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 6);
  }, [displayProducts]);
  const filteredProducts = displayProducts.filter((p) =>
    p.name.toLowerCase().includes(query.trim().toLowerCase())
  );
  const latestProducts = displayProducts.slice(0, 4);
  const promoProducts = displayProducts
    .filter((p) => !!p.promoPrice && p.promoPrice > 0 && p.promoPrice < p.price)
    .slice(0, 4);

  const heroTexts = [
    { sub: "Koleksi Terbaru 2026", title: "Tampil Beda,", title2: "Tampil Percaya Diri", cta: "Jelajahi Koleksi" },
    { sub: "Edisi Terbatas", title: "Gaya Yang", title2: "Tak Lekang Waktu", cta: "Lihat Koleksi" },
    { sub: "Premium Selection", title: "Kualitas Terbaik", title2: "Untuk Anda", cta: "Belanja Sekarang" },
  ];
  const handleAddCartFromCard = (product: UiProduct) => {
    const normalizedPromo = Number(product.promoPrice ?? 0);
    const finalPrice = normalizedPromo > 0
      ? normalizedPromo
      : product.discount
      ? Math.max(0, product.price - Math.floor((product.price * product.discount) / 100))
      : product.price;

    addItemToCart({
      productId: product.id,
      name: product.name,
      price: finalPrice,
      qty: 1,
      image: product.image,
    }).catch(() => {
      alert("Silakan login dulu untuk menambah keranjang");
    });
  };

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Bebas+Neue&family=DM+Sans:ital,wght@0,300;0,400;0,500;1,300&display=swap');

        *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

        body, #root, #__next { background: var(--bles-bg); }

        .page { font-family: 'DM Sans', sans-serif; background: var(--bles-bg); color: var(--bles-text); overflow-x: hidden; }

        /* ── HERO ── */
        .hero {
          position: relative;
          height: 100vh;
          min-height: 600px;
          display: flex;
          align-items: center;
          overflow: hidden;
        }
        .hero-bg {
          position: absolute;
          inset: 0;
          background: linear-gradient(135deg, var(--bles-surface-1) 0%, var(--bles-bg) 50%, var(--bles-surface-2) 100%);
        }
        /* Decorative shapes */
        .hero-shape {
          position: absolute;
          border-radius: 50%;
          filter: blur(100px);
          opacity: 0.12;
          animation: floatShape 8s ease-in-out infinite alternate;
        }
        .hero-shape-1 { width: 600px; height: 600px; background: var(--bles-accent); top: -150px; right: -100px; animation-delay: 0s; }
        .hero-shape-2 { width: 400px; height: 400px; background: #8b6914; bottom: -100px; left: -80px; animation-delay: -3s; }
        .hero-shape-3 { width: 200px; height: 200px; background: var(--bles-accent); top: 40%; left: 30%; animation-delay: -1.5s; }

        @keyframes floatShape {
          0% { transform: translate(0, 0) scale(1); }
          100% { transform: translate(30px, -40px) scale(1.1); }
        }

        /* Grain overlay */
        .hero-grain {
          position: absolute;
          inset: 0;
          opacity: 0.035;
          background-image: url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E");
          background-size: 256px 256px;
          pointer-events: none;
        }

        .hero-content {
          position: relative;
          z-index: 2;
          max-width: 1280px;
          margin: 0 auto;
          padding: 0 48px;
          width: 100%;
        }
        .hero-sub {
          font-size: 12px;
          letter-spacing: 4px;
          text-transform: uppercase;
          color: var(--bles-accent);
          margin-bottom: 20px;
          opacity: 0;
          animation: fadeUp 0.8s 0.2s forwards;
        }
        .hero-title {
          font-family: 'Bebas Neue', sans-serif;
          font-size: clamp(62px, 10vw, 120px);
          line-height: 0.95;
          color: var(--bles-text);
          letter-spacing: 2px;
        }
        .hero-title .line {
          display: block;
          opacity: 0;
          animation: fadeUp 0.8s forwards;
        }
        .hero-title .line:nth-child(1) { animation-delay: 0.35s; }
        .hero-title .line:nth-child(2) { animation-delay: 0.55s; color: var(--bles-text-faint); }

        .hero-cta {
          margin-top: 48px;
          display: inline-flex;
          align-items: center;
          gap: 12px;
          opacity: 0;
          animation: fadeUp 0.8s 0.8s forwards;
        }
        .hero-cta a {
          display: inline-flex;
          align-items: center;
          gap: 10px;
          background: var(--bles-accent);
          color: var(--bles-on-accent);
          text-decoration: none;
          padding: 16px 36px;
          font-size: 12px;
          font-weight: 500;
          letter-spacing: 2.5px;
          text-transform: uppercase;
          transition: background 0.35s, transform 0.35s, box-shadow 0.35s;
        }
        .hero-cta a:hover {
          background: var(--bles-accent-strong);
          transform: translateY(-2px);
          box-shadow: 0 8px 30px var(--bles-shadow);
        }
        .hero-cta a svg { transition: transform 0.3s; }
        .hero-cta a:hover svg { transform: translateX(4px); }

        @keyframes fadeUp {
          from { opacity: 0; transform: translateY(24px); }
          to { opacity: 1; transform: translateY(0); }
        }

        /* Hero dots */
        .hero-dots {
          position: absolute;
          bottom: 48px;
          left: 50%;
          transform: translateX(-50%);
          z-index: 2;
          display: flex;
          gap: 10px;
        }
        .hero-dot {
          width: 32px; height: 2px;
          background: var(--bles-border);
          cursor: pointer;
          transition: background 0.4s, width 0.4s;
          border: none;
        }
        .hero-dot.active { background: var(--bles-accent); width: 48px; }

        /* ── STATS ── */
        .stats-strip {
          display: flex;
          justify-content: center;
          gap: 80px;
          padding: 56px 48px;
          border-bottom: 1px solid var(--bles-border);
          background: var(--bles-surface-1);
        }
        .stat-item { text-align: center; }
        .stat-number {
          font-family: 'Bebas Neue', sans-serif;
          font-size: 42px;
          letter-spacing: 2px;
          color: var(--bles-text);
          display: block;
        }
        .stat-label {
          font-size: 11px;
          letter-spacing: 3px;
          text-transform: uppercase;
          color: var(--bles-text-faint);
          margin-top: 4px;
          display: block;
        }

        /* ── CATEGORIES ── */
        .section { padding: 100px 48px; max-width: 1280px; margin: 0 auto; }
        .section-header {
          display: flex;
          align-items: flex-end;
          justify-content: space-between;
          margin-bottom: 56px;
        }
        .section-header h2 {
          font-family: 'Bebas Neue', sans-serif;
          font-size: 44px;
          letter-spacing: 4px;
          color: var(--bles-text);
        }
        .section-header h2 span {
          color: var(--bles-accent);
        }
        .section-header a {
          color: var(--bles-text-muted);
          text-decoration: none;
          font-size: 12px;
          letter-spacing: 2px;
          text-transform: uppercase;
          border-bottom: 1px solid var(--bles-border);
          padding-bottom: 4px;
          transition: color 0.3s, border-color 0.3s;
        }
        .section-header a:hover { color: var(--bles-accent); border-color: var(--bles-accent); }

        .cat-grid {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 18px;
        }
        .cat-card {
          position: relative;
          height: 380px;
          overflow: hidden;
          cursor: pointer;
        }
        .cat-bg {
          position: absolute;
          inset: 0;
          transition: transform 0.6s ease;
        }
        .cat-bg-img {
          width: 100%;
          height: 100%;
          object-fit: cover;
          display: block;
        }
        .cat-card:hover .cat-bg { transform: scale(1.05); }
        .cat-overlay {
          position: absolute;
          inset: 0;
          background: linear-gradient(to top, rgba(0,0,0,0.7) 0%, rgba(0,0,0,0.1) 60%, transparent 100%);
        }
        .cat-content {
          position: absolute;
          bottom: 0; left: 0; right: 0;
          padding: 32px 28px;
        }
        .cat-content h3 {
          font-family: 'Bebas Neue', sans-serif;
          font-size: 26px;
          letter-spacing: 3px;
          color: var(--bles-text);
          margin-bottom: 6px;
        }
        .cat-content p {
          color: var(--bles-text-muted);
          font-size: 12px;
          letter-spacing: 1px;
        }
        .cat-arrow {
          position: absolute;
          top: 24px; right: 24px;
          width: 36px; height: 36px;
          border: 1px solid var(--bles-border);
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          transition: background 0.3s, border-color 0.3s, transform 0.3s;
        }
        .cat-card:hover .cat-arrow {
          background: var(--bles-accent);
          border-color: var(--bles-accent);
          transform: rotate(45deg);
        }
        .cat-arrow svg { width: 14px; height: 14px; stroke: var(--bles-text); fill: none; stroke-width: 2; }

        /* ── PRODUCTS ── */
        .product-grid {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 24px;
        }
        .home-search {
          display: flex;
          gap: 14px;
          align-items: center;
          margin-bottom: 24px;
        }
        .home-search input {
          flex: 1;
          background: var(--bles-surface-2);
          border: 1px solid var(--bles-border);
          color: var(--bles-text);
          padding: 12px 16px;
          border-radius: 999px;
          font-size: 12px;
          letter-spacing: 1px;
        }
        .home-search button {
          border: 1px solid var(--bles-border);
          background: var(--bles-accent);
          color: var(--bles-on-accent);
          padding: 12px 18px;
          border-radius: 999px;
          font-size: 11px;
          letter-spacing: 2px;
          text-transform: uppercase;
        }
        .info-banner {
          margin: 0 48px 64px;
          max-width: 1280px;
          margin-left: auto;
          margin-right: auto;
          border: 1px solid var(--bles-border);
          background: var(--bles-surface-1);
          padding: 20px 24px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 20px;
          flex-wrap: wrap;
        }
        .info-banner p { color: var(--bles-text-muted); font-size: 13px; }
        .info-banner strong { color: var(--bles-text); letter-spacing: 2px; font-size: 12px; }
        .product-card {
          position: relative;
          cursor: pointer;
        }
        .product-img-wrap {
          position: relative;
          aspect-ratio: 3/4;
          overflow: hidden;
          background: var(--bles-surface-2);
          display: flex;
          align-items: center;
          justify-content: center;
        }
        .product-img-link {
          display: block;
          width: 100%;
          height: 100%;
        }
        .product-img-placeholder {
          width: 100%; height: 100%;
          background: linear-gradient(145deg, var(--bles-surface-3) 0%, var(--bles-surface-1) 100%);
          transition: transform 0.5s;
          display: block;
          object-fit: contain;
        }
        .product-card.hovered .product-img-placeholder { transform: scale(1.04); }

        .product-tag {
          position: absolute;
          top: 16px; left: 16px;
          padding: 5px 14px;
          font-size: 10px;
          font-weight: 500;
          letter-spacing: 1.5px;
          text-transform: uppercase;
          z-index: 1;
        }
        .product-quick-actions {
          position: absolute;
          bottom: 16px; left: 50%;
          transform: translateX(-50%);
          display: flex;
          gap: 8px;
          opacity: 0;
          transition: opacity 0.35s, transform 0.35s;
          transform: translateX(-50%) translateY(8px);
          z-index: 2;
        }
        .product-quick-actions.visible {
          opacity: 1;
          transform: translateX(-50%) translateY(0);
        }
        .quick-btn {
          width: 42px; height: 42px;
          background: rgba(255,255,255,0.92);
          border: none;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          transition: background 0.3s, transform 0.2s;
        }
        .quick-btn svg { stroke: #0a0a0a; }
        .quick-btn:hover { background: #c9a96e; transform: scale(1.08); }
        .quick-btn:hover svg { stroke: #0a0a0a; }

        .product-info { padding: 18px 0 0; }
        .product-name {
          font-size: 14px;
          font-weight: 400;
          color: var(--bles-text);
          margin-bottom: 6px;
          transition: color 0.3s;
        }
        .product-card:hover .product-name { color: var(--bles-accent); }
        .product-price-row {
          display: flex;
          align-items: center;
          gap: 8px;
        }
        .product-price {
          font-size: 14px;
          color: var(--bles-text);
          font-weight: 600;
        }
        .product-price-original {
          font-size: 12px;
          color: var(--bles-text);
          text-decoration: line-through;
          opacity: 0.64;
          font-weight: 500;
        }
        .detail-inline-link {
          display: inline-block;
          margin-top: 8px;
          color: var(--bles-accent);
          text-decoration: none;
          font-size: 11px;
          letter-spacing: 1px;
          text-transform: uppercase;
        }

        /* ── PROMO BANNER ── */
        .promo-banner {
          margin: 0 48px 100px;
          max-width: 1280px;
          margin-left: auto;
          margin-right: auto;
          position: relative;
          height: 280px;
          overflow: hidden;
          display: flex;
          align-items: center;
          justify-content: center;
        }
        .promo-bg {
          position: absolute;
          inset: 0;
          background: linear-gradient(135deg, var(--bles-surface-3) 0%, var(--bles-bg) 50%, var(--bles-surface-2) 100%);
        }
        .promo-accent {
          position: absolute;
          width: 300px; height: 300px;
          border-radius: 50%;
          background: var(--bles-accent);
          opacity: 0.08;
          filter: blur(60px);
        }
        .promo-accent-1 { top: -80px; right: 10%; }
        .promo-accent-2 { bottom: -100px; left: 5%; width: 200px; height: 200px; }

        .promo-content {
          position: relative;
          z-index: 2;
          text-align: center;
        }
        .promo-content .promo-label {
          font-size: 11px;
          letter-spacing: 4px;
          text-transform: uppercase;
          color: var(--bles-accent);
          margin-bottom: 16px;
        }
        .promo-content h2 {
          font-family: 'Bebas Neue', sans-serif;
          font-size: 52px;
          letter-spacing: 6px;
          color: var(--bles-text);
          margin-bottom: 12px;
        }
        .promo-content p {
          color: var(--bles-text-faint);
          font-size: 14px;
          font-weight: 300;
          margin-bottom: 30px;
        }
        .promo-btn {
          display: inline-block;
          border: 1px solid var(--bles-accent);
          color: var(--bles-accent);
          text-decoration: none;
          padding: 13px 40px;
          font-size: 11px;
          font-weight: 500;
          letter-spacing: 3px;
          text-transform: uppercase;
          transition: background 0.35s, color 0.35s, transform 0.3s;
        }
        .promo-btn:hover {
          background: var(--bles-accent);
          color: var(--bles-on-accent);
          transform: translateY(-2px);
        }

        /* ── RESPONSIVE ── */
        /* Detail Form */
        .detail-section {
          padding: 100px 48px;
          max-width: 1280px;
          margin: 0 auto;
        }
        .detail-card {
          display: grid;
          grid-template-columns: 1.1fr 1fr;
          gap: 40px;
          background: var(--bles-surface-1);
          border: 1px solid var(--bles-border);
          padding: 28px;
        }
        .detail-photo {
          position: relative;
          min-height: 420px;
          background: linear-gradient(145deg, var(--bles-surface-3) 0%, var(--bles-surface-1) 100%);
          overflow: hidden;
        }
        .detail-photo img {
          width: 100%;
          height: 100%;
          object-fit: contain;
          display: block;
        }
        .detail-info h3 {
          font-family: 'Bebas Neue', sans-serif;
          font-size: 42px;
          letter-spacing: 3px;
        }
        .detail-price {
          margin-top: 10px;
          font-size: 20px;
          color: var(--bles-text);
        }
        .detail-price .cut {
          margin-left: 10px;
          font-size: 12px;
          color: var(--bles-text-faint);
          text-decoration: line-through;
        }
        .detail-price .badge {
          margin-left: 10px;
          font-size: 11px;
          color: #e74c3c;
          letter-spacing: 2px;
          text-transform: uppercase;
        }
        .detail-row { margin-top: 20px; }
        .detail-label {
          font-size: 11px;
          letter-spacing: 2px;
          text-transform: uppercase;
          color: var(--bles-text-muted);
          margin-bottom: 10px;
        }
        .detail-options {
          display: flex;
          flex-wrap: wrap;
          gap: 10px;
        }
        .detail-pill {
          border: 1px solid var(--bles-border);
          background: transparent;
          color: var(--bles-text);
          padding: 8px 14px;
          font-size: 12px;
          letter-spacing: 1px;
          border-radius: 999px;
        }
        .detail-pill.active {
          border-color: var(--bles-accent);
          color: var(--bles-accent);
        }
        .detail-stock {
          margin-top: 6px;
          font-size: 12px;
          color: var(--bles-text-faint);
        }
        .detail-actions {
          margin-top: 26px;
          display: flex;
          gap: 12px;
          flex-wrap: wrap;
        }
        .detail-btn {
          padding: 12px 20px;
          font-size: 11px;
          letter-spacing: 2px;
          text-transform: uppercase;
          border: 1px solid var(--bles-border);
          background: transparent;
          color: var(--bles-text);
        }
        .detail-btn.primary {
          background: var(--bles-accent);
          color: var(--bles-on-accent);
          border-color: var(--bles-accent);
        }

        @media (max-width: 1024px) {
          .product-grid, .cat-grid { grid-template-columns: repeat(3, 1fr); }
        }
        @media (max-width: 768px) {
          .section { padding: 64px 24px; }
          .detail-section { padding: 64px 24px; }
          .detail-card { grid-template-columns: 1fr; }
          .product-grid, .cat-grid { grid-template-columns: repeat(2, 1fr); }
          .stats-strip { gap: 40px; flex-wrap: wrap; padding: 40px 24px; }
          .hero-content { padding: 0 24px; }
          .promo-banner { margin: 0 24px 64px; height: auto; padding: 60px 24px; }
          .info-banner { margin: 0 24px 48px; }
        }
        @media (max-width: 480px) {
          .product-grid { grid-template-columns: repeat(2, 1fr); gap: 14px; }
          .cat-grid { grid-template-columns: repeat(2, 1fr); }
          .cat-card { height: 260px; }
        }
      `}</style>

      <div className="page">
        {/* ── HERO ── */}
        <section className="hero">
          <div className="hero-bg" />
          <div className="hero-shape hero-shape-1" />
          <div className="hero-shape hero-shape-2" />
          <div className="hero-shape hero-shape-3" />
          <div className="hero-grain" />

          <div className="hero-content">
            <p className="hero-sub" key={`sub-${heroIdx}`}>{heroTexts[heroIdx].sub}</p>
            <h1 className="hero-title" key={`title-${heroIdx}`}>
              <span className="line">{heroTexts[heroIdx].title}</span>
              <span className="line">{heroTexts[heroIdx].title2}</span>
            </h1>
            <div className="hero-cta">
              <a href="#">
                {heroTexts[heroIdx].cta}
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/></svg>
              </a>
            </div>
          </div>

          <div className="hero-dots">
            {heroTexts.map((_, i) => (
              <button key={i} className={`hero-dot ${heroIdx === i ? "active" : ""}`} onClick={() => setHeroIdx(i)} />
            ))}
          </div>
        </section>

        {/* ── STATS ── */}
        <div className="stats-strip">
          <StatItem number={5000} suffix="+" label="Happy Customers" />
          <StatItem number={200} suffix="+" label="Produk Tersedia" />
          <StatItem number={50} suffix="+" label="Brand Ternama" />
          <StatItem number={100} suffix="%" label="Kualitas Terjamin" />
        </div>

        {/* ── CATEGORIES ── */}
        <div className="section">
          <div className="section-header">
            <h2>Jelajahi <span>Kategori</span></h2>
            <Link href="/products">Lihat Semua</Link>
          </div>
          <div className="cat-grid">
            {homeCategories.map((cat, idx) => (
              <Link
                key={cat.name}
                href={`/products?category=${encodeURIComponent(cat.name)}`}
                className="cat-card"
              >
                <div className="cat-bg" style={{ background: categoryColors[idx % categoryColors.length] }}>
                  {cat.image ? (
                    <Image
                      src={cat.image}
                      alt={cat.name}
                      width={900}
                      height={1200}
                      className="cat-bg-img"
                      unoptimized
                    />
                  ) : null}
                </div>
                <div className="cat-overlay" />
                <div className="cat-arrow">
                  <svg viewBox="0 0 24 24"><line x1="7" y1="17" x2="17" y2="7"/><polyline points="7 7 17 7 17 17"/></svg>
                </div>
                <div className="cat-content">
                  <h3>{cat.name}</h3>
                  <p>{cat.count} Produk</p>
                </div>
              </Link>
            ))}
          </div>
        </div>

        {/* ── FEATURED PRODUCTS ── */}
        <div className="section" style={{ paddingTop: 0 }}>
          <div className="section-header">
            <h2>Produk <span>Promo</span></h2>
            <Link href="/products">Lihat Semua â†’</Link>
          </div>
          <div className="product-grid">
            {(promoProducts.length > 0 ? promoProducts : displayProducts.slice(0, 4)).map((p) => (
              <ProductCard key={p.id} product={p} onAddCart={handleAddCartFromCard} />
            ))}
          </div>
        </div>

        <div className="section" style={{ paddingTop: 0 }}>
          <div className="section-header">
            <h2>Produk <span>Terbaru</span></h2>
            <a href="#">Lihat Semua â†’</a>
          </div>
          <div className="product-grid">
            {latestProducts.map((p) => (
              <ProductCard key={p.id} product={p} onAddCart={handleAddCartFromCard} />
            ))}
          </div>
        </div>

        <div className="info-banner">
          <strong>INFO TOKO</strong>
          <p>Gratis ongkir Jabodetabek • CS WhatsApp 09.00 - 21.00 • Garansi tukar size 7 hari</p>
        </div>

        <div className="section" style={{ paddingTop: 0 }}>
          <div className="section-header">
            <h2>Koleksi <span>Terpilih</span></h2>
            <a href="#">Lihat Semua →</a>
          </div>
        <div className="home-search">
          <input
            type="search"
            placeholder="Cari produk terbaru..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          <button>Search</button>
        </div>
        <div className="product-grid">
            {filteredProducts.map((p) => <ProductCard key={p.id} product={p} onAddCart={handleAddCartFromCard} />)}
        </div>
        </div>

        {/* ── PROMO BANNER ── */}
        <div className="promo-banner">
          <div className="promo-bg" />
          <div className="promo-accent promo-accent-1" />
          <div className="promo-accent promo-accent-2" />
          <div className="promo-content">
            <p className="promo-label">Penawaran Spesial</p>
            <h2>DISKON HINGGA 70%</h2>
            <p>Jangan lewatkan kesempatan emas ini untuk mendapatkan koleksi pilihan dengan harga terbaik</p>
            <a href="#" className="promo-btn">Belanja Sekarang</a>
          </div>
        </div>

        {/* â”€â”€ DETAIL FORM â”€â”€ */}
                <section className="detail-section">
          <div className="section-header" style={{ marginBottom: 0 }}>
            <h2>Detail <span>Produk</span></h2>
            <Link href="/detail-produk">Buka Form Detail</Link>
          </div>
        </section>

      </div>
    </>
  );
}


