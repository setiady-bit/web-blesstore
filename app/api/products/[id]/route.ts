import { NextResponse } from "next/server";
import { getDb } from "../../../../lib/db";
import { ensureProductPromoColumn } from "../../../../lib/product-schema";
import {
  applySizeStocksToVariants,
  ensureProductVariantsSeeded,
  ensureStockTables,
  getSizeStockSummary,
  SizeStocksMap,
  syncProductTotalStock,
} from "../../../../lib/stock";

const parseJsonArray = (val: unknown) => {
  if (Array.isArray(val)) return val;
  if (typeof val === "string") {
    try {
      const parsed = JSON.parse(val);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }
  return [];
};

type ProductBody = {
  name: string;
  category: string;
  price: number;
  promoPrice?: number | null;
  discount: number;
  status: "active" | "inactive";
  sizes: string[];
  colors: string[];
  sizeStocks?: SizeStocksMap;
  image: string;
  description: string;
  sku: string;
  stock: number;
};

const safeLogBody = (body: Partial<ProductBody>) => ({
  name: body.name,
  category: body.category,
  price: body.price,
  promoPrice: body.promoPrice,
  discount: body.discount,
  status: body.status,
  sizesCount: Array.isArray(body.sizes) ? body.sizes.length : 0,
  colorsCount: Array.isArray(body.colors) ? body.colors.length : 0,
  imageLength: typeof body.image === "string" ? body.image.length : 0,
  descriptionLength: typeof body.description === "string" ? body.description.length : 0,
  sku: body.sku,
  stock: body.stock,
  sizeStocksKeys: body.sizeStocks ? Object.keys(body.sizeStocks).length : 0,
});

const estimateBase64Bytes = (dataUrl?: string) => {
  if (!dataUrl) return 0;
  const comma = dataUrl.indexOf(",");
  const base64 = comma >= 0 ? dataUrl.slice(comma + 1) : dataUrl;
  return Math.floor((base64.length * 3) / 4);
};

type RouteContext = { params: Promise<{ id: string }> | { id: string } };

const resolveParams = async (ctx: RouteContext) => {
  const maybePromise = ctx.params as Promise<{ id: string }> | { id: string };
  if (typeof (maybePromise as Promise<{ id: string }>).then === "function") {
    return maybePromise as Promise<{ id: string }>;
  }
  return maybePromise as { id: string };
};

export async function GET(_: Request, ctx: RouteContext) {
  try {
    const params = await resolveParams(ctx);
    const db = getDb();
    await ensureProductPromoColumn(db);
    await ensureStockTables(db);
    const [rows] = await db.query(
      "SELECT id, name, category, price, promo_price, discount, status, sizes, colors, image, description, sku, stock, created_at FROM products WHERE id = ? LIMIT 1",
      [params.id]
    );
    if (!Array.isArray(rows) || rows.length === 0) {
      return NextResponse.json({ ok: false, message: "Produk tidak ditemukan" }, { status: 404 });
    }
    const row = rows[0] as { sizes?: unknown; colors?: unknown; id: number; stock?: number } & Record<string, unknown>;
    const sizes = parseJsonArray(row.sizes);
    const colors = parseJsonArray(row.colors);
    await ensureProductVariantsSeeded(db, {
      id: row.id,
      stock: Number(row.stock || 0),
      sizes,
      colors,
    });
    const sizeStockSummary = await getSizeStockSummary(db, row.id);
    const totalStock = await syncProductTotalStock(db, row.id);
    const data = {
      ...row,
      promoPrice:
        (row as { promo_price?: number | null }).promo_price === null ||
        typeof (row as { promo_price?: number | null }).promo_price === "undefined"
          ? null
          : Number((row as { promo_price?: number | null }).promo_price),
      sizes,
      colors,
      stock: totalStock,
      sizeStockSummary,
    };
    return NextResponse.json({ ok: true, data });
  } catch (err) {
    console.error("[api/products/:id] GET error", err);
    return NextResponse.json({ ok: false, message: "Server error" }, { status: 500 });
  }
}

export async function PATCH(req: Request, ctx: RouteContext) {
  try {
    const params = await resolveParams(ctx);
    const body = (await req.json()) as ProductBody;
    if (body.image && estimateBase64Bytes(body.image) > 350 * 1024) {
      return NextResponse.json({ ok: false, message: "Ukuran foto terlalu besar. Kompres foto terlebih dulu." }, { status: 413 });
    }
    console.log("[api/products/:id] PATCH id", params.id, "body", safeLogBody(body));
    const db = getDb();
    await ensureProductPromoColumn(db);
    await ensureStockTables(db);
    const [result] = await db.query(
      `UPDATE products
       SET name = ?, category = ?, price = ?, promo_price = ?, discount = ?, status = ?, sizes = ?, colors = ?, image = ?, description = ?, sku = ?, stock = ?
       WHERE id = ?`,
      [
        body.name,
        body.category,
        body.price || 0,
        body.promoPrice ?? null,
        body.discount || 0,
        body.status || "active",
        JSON.stringify(body.sizes || []),
        JSON.stringify(body.colors || []),
        body.image || "",
        body.description || "",
        body.sku || "",
        body.stock || 0,
        params.id,
      ]
    );
    const affectedRows = (result as { affectedRows?: number }).affectedRows || 0;
    if (affectedRows === 0) {
      return NextResponse.json({ ok: false, message: "Produk tidak ditemukan" }, { status: 404 });
    }

    const productId = Number(params.id);
    await ensureProductVariantsSeeded(db, {
      id: productId,
      stock: body.stock || 0,
      sizes: body.sizes || [],
      colors: body.colors || [],
    });
    if (body.sizeStocks && typeof body.sizeStocks === "object") {
      await applySizeStocksToVariants(db, productId, body.sizeStocks);
    }
    await syncProductTotalStock(db, productId);

    const [rows] = await db.query(
      "SELECT id, name, category, price, promo_price, discount, status, sizes, colors, image, description, sku, stock, created_at FROM products WHERE id = ? LIMIT 1",
      [params.id]
    );
    const row = Array.isArray(rows) && rows.length > 0 ? rows[0] : null;
    const data =
      row && typeof row === "object"
        ? {
            ...row,
            promoPrice:
              (row as { promo_price?: number | null }).promo_price === null ||
              typeof (row as { promo_price?: number | null }).promo_price === "undefined"
                ? null
                : Number((row as { promo_price?: number | null }).promo_price),
            sizes: parseJsonArray((row as { sizes?: unknown }).sizes),
            colors: parseJsonArray((row as { colors?: unknown }).colors),
          }
        : null;

    return NextResponse.json({ ok: true, message: "Produk diperbarui", data });
  } catch (err) {
    console.error("[api/products/:id] PATCH error", err);
    return NextResponse.json({ ok: false, message: "Server error" }, { status: 500 });
  }
}

export async function DELETE(_: Request, ctx: RouteContext) {
  try {
    const params = await resolveParams(ctx);
    const db = getDb();
    console.log("[api/products/:id] DELETE id", params.id);
    const [result] = await db.query("DELETE FROM products WHERE id = ?", [params.id]);
    const affectedRows = (result as { affectedRows?: number }).affectedRows || 0;
    if (affectedRows === 0) {
      return NextResponse.json({ ok: false, message: "Produk tidak ditemukan" }, { status: 404 });
    }
    return NextResponse.json({ ok: true, message: "Produk dihapus" });
  } catch (err) {
    console.error("[api/products/:id] DELETE error", err);
    return NextResponse.json({ ok: false, message: "Server error" }, { status: 500 });
  }
}
