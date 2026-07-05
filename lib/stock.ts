import { ResultSetHeader, RowDataPacket } from "mysql2";
import { Pool } from "mysql2/promise";

let initialized = false;

export type ProductForVariant = {
  id: number;
  stock: number;
  sizes: string[];
  colors: string[];
};

export type SizeStocksMap = Record<string, number>;

export function normalizeVariantValues(values: string[]) {
  return values
    .map((v) => v.trim())
    .filter(Boolean);
}

export function buildVariantCombos(sizes: string[], colors: string[]) {
  const safeSizes = normalizeVariantValues(sizes);
  const safeColors = normalizeVariantValues(colors);

  const sizeList = safeSizes.length > 0 ? safeSizes : [""];
  const colorList = safeColors.length > 0 ? safeColors : [""];

  const combos: Array<{ size: string; color: string }> = [];
  for (const s of sizeList) {
    for (const c of colorList) {
      combos.push({ size: s, color: c });
    }
  }
  return combos;
}

export async function ensureStockTables(db: Pool) {
  if (initialized) return;

  await db.query(`
    CREATE TABLE IF NOT EXISTS stock_variants (
      id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
      product_id BIGINT UNSIGNED NOT NULL,
      size VARCHAR(50) NOT NULL DEFAULT '',
      color VARCHAR(50) NOT NULL DEFAULT '',
      stock INT NOT NULL DEFAULT 0,
      low_stock_threshold INT NOT NULL DEFAULT 5,
      created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      PRIMARY KEY (id),
      UNIQUE KEY uniq_product_variant (product_id, size, color),
      KEY idx_stock_product (product_id),
      KEY idx_stock_low (stock, low_stock_threshold)
    )
  `);

  initialized = true;
}

export async function ensureProductVariantsSeeded(db: Pool, product: ProductForVariant) {
  const combos = buildVariantCombos(product.sizes, product.colors);
  if (combos.length === 0) return;

  const [existingRows] = await db.query<RowDataPacket[]>(
    "SELECT id FROM stock_variants WHERE product_id = ?",
    [product.id]
  );

  if (Array.isArray(existingRows) && existingRows.length > 0) {
    const expected = new Set(combos.map((c) => `${c.size}::${c.color}`));
    const [variantRows] = await db.query<RowDataPacket[]>(
      "SELECT size, color FROM stock_variants WHERE product_id = ?",
      [product.id]
    );
    const existingSet = new Set(
      (variantRows || []).map((r) => `${String(r.size || "")}::${String(r.color || "")}`)
    );
    for (const combo of combos) {
      const key = `${combo.size}::${combo.color}`;
      if (!existingSet.has(key)) {
        await db.query<ResultSetHeader>(
          `INSERT INTO stock_variants (product_id, size, color, stock, low_stock_threshold)
           VALUES (?, ?, ?, 0, 5)`,
          [product.id, combo.size, combo.color]
        );
      }
    }

    const placeholders = Array.from(expected).map(() => "?").join(",");
    if (placeholders) {
      await db.query<ResultSetHeader>(
        `DELETE FROM stock_variants
         WHERE product_id = ?
           AND CONCAT(size, '::', color) NOT IN (${placeholders})`,
        [product.id, ...Array.from(expected)]
      );
    }
    return;
  }

  const defaultStockEach = Math.floor((Number(product.stock) || 0) / combos.length);
  let remainder = (Number(product.stock) || 0) - defaultStockEach * combos.length;

  for (const combo of combos) {
    const stock = defaultStockEach + (remainder > 0 ? 1 : 0);
    if (remainder > 0) remainder -= 1;
    await db.query<ResultSetHeader>(
      `INSERT INTO stock_variants (product_id, size, color, stock, low_stock_threshold)
       VALUES (?, ?, ?, ?, 5)`,
      [product.id, combo.size, combo.color, stock]
    );
  }
}

export async function syncProductTotalStock(db: Pool, productId: number) {
  const [sumRows] = await db.query<RowDataPacket[]>(
    "SELECT COALESCE(SUM(stock), 0) AS total_stock FROM stock_variants WHERE product_id = ?",
    [productId]
  );
  const totalStock = Number((sumRows?.[0] as { total_stock?: number })?.total_stock || 0);
  await db.query<ResultSetHeader>("UPDATE products SET stock = ? WHERE id = ?", [totalStock, productId]);
  return totalStock;
}

export async function applySizeStocksToVariants(
  db: Pool,
  productId: number,
  sizeStocks: SizeStocksMap
) {
  const normalizedEntries = Object.entries(sizeStocks)
    .map(([size, stock]) => [size.trim(), Math.max(0, Math.floor(Number(stock) || 0))] as const)
    .filter(([size]) => !!size);

  if (normalizedEntries.length === 0) return;

  const [variantRows] = await db.query<RowDataPacket[]>(
    "SELECT id, size FROM stock_variants WHERE product_id = ? ORDER BY id ASC",
    [productId]
  );

  const variants = Array.isArray(variantRows) ? variantRows : [];
  for (const [size, totalSizeStock] of normalizedEntries) {
    const sameSizeVariants = variants.filter((v) => String(v.size || "") === size);
    if (sameSizeVariants.length === 0) continue;

    const base = Math.floor(totalSizeStock / sameSizeVariants.length);
    let remainder = totalSizeStock - base * sameSizeVariants.length;

    for (const v of sameSizeVariants) {
      const nextStock = base + (remainder > 0 ? 1 : 0);
      if (remainder > 0) remainder -= 1;
      await db.query<ResultSetHeader>("UPDATE stock_variants SET stock = ? WHERE id = ?", [
        nextStock,
        Number(v.id),
      ]);
    }
  }
}

export async function getSizeStockSummary(db: Pool, productId: number) {
  const [rows] = await db.query<RowDataPacket[]>(
    `SELECT size, COALESCE(SUM(stock), 0) AS stock
     FROM stock_variants
     WHERE product_id = ?
     GROUP BY size`,
    [productId]
  );
  const summary: Record<string, number> = {};
  for (const row of rows || []) {
    const size = String(row.size || "").trim();
    if (!size) continue;
    summary[size] = Number(row.stock || 0);
  }
  return summary;
}
