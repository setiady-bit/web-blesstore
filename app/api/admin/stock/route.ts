import { RowDataPacket } from "mysql2";
import { NextResponse } from "next/server";
import { getDb } from "../../../../lib/db";
import {
  ensureProductVariantsSeeded,
  ensureStockTables,
  syncProductTotalStock,
} from "../../../../lib/stock";

type ProductRow = RowDataPacket & {
  id: number;
  name: string;
  category: string;
  stock: number;
  status: "active" | "inactive";
  sizes: string;
  colors: string;
};

type VariantRow = RowDataPacket & {
  id: number;
  product_id: number;
  size: string;
  color: string;
  stock: number;
  low_stock_threshold: number;
  updated_at: string;
};

const parseJsonArray = (val: unknown) => {
  if (Array.isArray(val)) return val.map(String);
  if (typeof val === "string") {
    try {
      const parsed = JSON.parse(val);
      return Array.isArray(parsed) ? parsed.map(String) : [];
    } catch {
      return [];
    }
  }
  return [];
};

export async function GET() {
  try {
    const db = getDb();
    await ensureStockTables(db);

    const [productRows] = await db.query<ProductRow[]>(
      `SELECT id, name, category, stock, status, sizes, colors
       FROM products
       ORDER BY id DESC`
    );
    const products = Array.isArray(productRows) ? productRows : [];

    for (const product of products) {
      await ensureProductVariantsSeeded(db, {
        id: product.id,
        stock: product.stock || 0,
        sizes: parseJsonArray(product.sizes),
        colors: parseJsonArray(product.colors),
      });
      await syncProductTotalStock(db, product.id);
    }

    const [variantRows] = await db.query<VariantRow[]>(
      `SELECT id, product_id, size, color, stock, low_stock_threshold, updated_at
       FROM stock_variants
       ORDER BY product_id DESC, size ASC, color ASC`
    );

    const variantMap = new Map<number, VariantRow[]>();
    for (const row of variantRows || []) {
      const list = variantMap.get(row.product_id) || [];
      list.push(row);
      variantMap.set(row.product_id, list);
    }

    const data = products.map((p) => {
      const variants = (variantMap.get(p.id) || []).map((v) => ({
        id: v.id,
        size: v.size || "-",
        color: v.color || "-",
        stock: v.stock,
        lowStockThreshold: v.low_stock_threshold,
        isLow: v.stock <= v.low_stock_threshold,
        updatedAt: v.updated_at,
      }));
      const lowCount = variants.filter((v) => v.isLow).length;
      return {
        id: p.id,
        name: p.name,
        category: p.category,
        stock: p.stock,
        status: p.status,
        lowVariantCount: lowCount,
        variants,
      };
    });

    const lowStockNotifications = data.flatMap((p) =>
      p.variants
        .filter((v) => v.isLow)
        .map((v) => ({
          productId: p.id,
          productName: p.name,
          category: p.category,
          variantLabel: `${v.size} / ${v.color}`,
          stock: v.stock,
          threshold: v.lowStockThreshold,
        }))
    );

    return NextResponse.json({
      ok: true,
      data,
      notifications: lowStockNotifications,
    });
  } catch (err) {
    console.error("[api/admin/stock] GET error", err);
    return NextResponse.json({ ok: false, message: "Server error" }, { status: 500 });
  }
}

