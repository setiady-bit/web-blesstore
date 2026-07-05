import { Pool, RowDataPacket } from "mysql2/promise";

let initialized = false;

export async function ensureCommerceTables(db: Pool) {
  if (initialized) return;

  await db.query(`
    CREATE TABLE IF NOT EXISTS cart_items (
      id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
      user_id BIGINT UNSIGNED NOT NULL,
      product_id BIGINT UNSIGNED NOT NULL,
      name VARCHAR(255) NOT NULL,
      price INT NOT NULL DEFAULT 0,
      image LONGTEXT NULL,
      size VARCHAR(50) NULL,
      color VARCHAR(50) NULL,
      qty INT NOT NULL DEFAULT 1,
      created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      PRIMARY KEY (id),
      UNIQUE KEY uniq_user_product_variant (user_id, product_id, size, color),
      KEY idx_cart_user (user_id)
    )
  `);

  await db.query(`
    CREATE TABLE IF NOT EXISTS orders (
      id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
      user_id BIGINT UNSIGNED NOT NULL,
      customer_name VARCHAR(255) NOT NULL,
      customer_phone VARCHAR(50) NOT NULL,
      customer_email VARCHAR(255) NOT NULL,
      shipping_address TEXT NOT NULL,
      shipping_method VARCHAR(50) NOT NULL DEFAULT 'delivery',
      shipping_carrier VARCHAR(80) NULL,
      shipping_tracking_number VARCHAR(120) NULL,
      shipping_status VARCHAR(50) NOT NULL DEFAULT 'not_shipped',
      shipping_notes TEXT NULL,
      shipped_at DATETIME NULL,
      delivered_at DATETIME NULL,
      payment_method VARCHAR(50) NOT NULL,
      payment_provider VARCHAR(50) NULL,
      payment_status VARCHAR(50) NOT NULL DEFAULT 'unpaid',
      payment_ai_score INT NOT NULL DEFAULT 0,
      payment_ai_result VARCHAR(50) NOT NULL DEFAULT 'unknown',
      payment_reference VARCHAR(120) NULL,
      payment_paid_to_number VARCHAR(120) NULL,
      payment_paid_to_name VARCHAR(120) NULL,
      payment_paid_amount INT NULL,
      payment_proof_url LONGTEXT NULL,
      payment_verified_at DATETIME NULL,
      payment_notes TEXT NULL,
      subtotal INT NOT NULL DEFAULT 0,
      shipping_fee INT NOT NULL DEFAULT 0,
      total INT NOT NULL DEFAULT 0,
      status VARCHAR(50) NOT NULL DEFAULT 'pending',
      created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
      PRIMARY KEY (id),
      KEY idx_orders_user (user_id)
    )
  `);

  const ensureOrderColumn = async (column: string, sql: string) => {
    const [rows] = await db.query<RowDataPacket[]>(`SHOW COLUMNS FROM orders LIKE '${column}'`);
    if (!Array.isArray(rows) || rows.length === 0) {
      await db.query(sql);
    }
  };

  await ensureOrderColumn("payment_provider", "ALTER TABLE orders ADD COLUMN payment_provider VARCHAR(50) NULL");
  await ensureOrderColumn("shipping_method", "ALTER TABLE orders ADD COLUMN shipping_method VARCHAR(50) NOT NULL DEFAULT 'delivery'");
  await ensureOrderColumn("shipping_carrier", "ALTER TABLE orders ADD COLUMN shipping_carrier VARCHAR(80) NULL");
  await ensureOrderColumn("shipping_tracking_number", "ALTER TABLE orders ADD COLUMN shipping_tracking_number VARCHAR(120) NULL");
  await ensureOrderColumn("shipping_status", "ALTER TABLE orders ADD COLUMN shipping_status VARCHAR(50) NOT NULL DEFAULT 'not_shipped'");
  await ensureOrderColumn("shipping_notes", "ALTER TABLE orders ADD COLUMN shipping_notes TEXT NULL");
  await ensureOrderColumn("shipped_at", "ALTER TABLE orders ADD COLUMN shipped_at DATETIME NULL");
  await ensureOrderColumn("delivered_at", "ALTER TABLE orders ADD COLUMN delivered_at DATETIME NULL");
  await ensureOrderColumn("payment_status", "ALTER TABLE orders ADD COLUMN payment_status VARCHAR(50) NOT NULL DEFAULT 'unpaid'");
  await ensureOrderColumn("payment_ai_score", "ALTER TABLE orders ADD COLUMN payment_ai_score INT NOT NULL DEFAULT 0");
  await ensureOrderColumn("payment_ai_result", "ALTER TABLE orders ADD COLUMN payment_ai_result VARCHAR(50) NOT NULL DEFAULT 'unknown'");
  await ensureOrderColumn("payment_reference", "ALTER TABLE orders ADD COLUMN payment_reference VARCHAR(120) NULL");
  await ensureOrderColumn("payment_paid_to_number", "ALTER TABLE orders ADD COLUMN payment_paid_to_number VARCHAR(120) NULL");
  await ensureOrderColumn("payment_paid_to_name", "ALTER TABLE orders ADD COLUMN payment_paid_to_name VARCHAR(120) NULL");
  await ensureOrderColumn("payment_paid_amount", "ALTER TABLE orders ADD COLUMN payment_paid_amount INT NULL");
  await ensureOrderColumn("payment_proof_url", "ALTER TABLE orders ADD COLUMN payment_proof_url LONGTEXT NULL");
  await ensureOrderColumn("payment_verified_at", "ALTER TABLE orders ADD COLUMN payment_verified_at DATETIME NULL");
  await ensureOrderColumn("payment_notes", "ALTER TABLE orders ADD COLUMN payment_notes TEXT NULL");

  await db.query(`
    CREATE TABLE IF NOT EXISTS order_items (
      id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
      order_id BIGINT UNSIGNED NOT NULL,
      product_id BIGINT UNSIGNED NOT NULL,
      name VARCHAR(255) NOT NULL,
      price INT NOT NULL DEFAULT 0,
      image LONGTEXT NULL,
      size VARCHAR(50) NULL,
      color VARCHAR(50) NULL,
      qty INT NOT NULL DEFAULT 1,
      created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
      PRIMARY KEY (id),
      KEY idx_order_items_order (order_id)
    )
  `);

  initialized = true;
}
