import { Pool, RowDataPacket } from "mysql2/promise";

let ensuredPromoColumn = false;

export async function ensureProductPromoColumn(db: Pool) {
  if (ensuredPromoColumn) return;

  const [rows] = await db.query<RowDataPacket[]>("SHOW COLUMNS FROM products LIKE 'promo_price'");
  if (!Array.isArray(rows) || rows.length === 0) {
    await db.query("ALTER TABLE products ADD COLUMN promo_price INT NULL DEFAULT NULL");
  }

  ensuredPromoColumn = true;
}
