import { Pool, RowDataPacket } from "mysql2/promise";

export type AdminPaymentConfig = {
  bankName: string;
  bankAccountNumber: string;
  bankAccountHolder: string;
  ewalletProvider: string;
  ewalletNumber: string;
  ewalletHolder: string;
  qrisLabel: string;
  qrisImageUrl: string;
};

const DEFAULT_CONFIG: AdminPaymentConfig = {
  bankName: "",
  bankAccountNumber: "",
  bankAccountHolder: "",
  ewalletProvider: "dana",
  ewalletNumber: "",
  ewalletHolder: "",
  qrisLabel: "",
  qrisImageUrl: "/payments/qris.png",
};

let ensured = false;

export async function ensureAdminPaymentConfigTable(db: Pool) {
  if (ensured) return;

  await db.query(`
    CREATE TABLE IF NOT EXISTS admin_payment_config (
      id TINYINT UNSIGNED NOT NULL PRIMARY KEY,
      bank_name VARCHAR(80) NULL,
      bank_account_number VARCHAR(120) NULL,
      bank_account_holder VARCHAR(120) NULL,
      ewallet_provider VARCHAR(40) NULL,
      ewallet_number VARCHAR(120) NULL,
      ewallet_holder VARCHAR(120) NULL,
      qris_label VARCHAR(120) NULL,
      qris_image_url LONGTEXT NULL,
      updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
    )
  `);

  const [rows] = await db.query<RowDataPacket[]>("SELECT id FROM admin_payment_config WHERE id = 1 LIMIT 1");
  if (!Array.isArray(rows) || rows.length === 0) {
    await db.query(
      `INSERT INTO admin_payment_config
       (id, bank_name, bank_account_number, bank_account_holder, ewallet_provider, ewallet_number, ewallet_holder, qris_label, qris_image_url)
       VALUES (1, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        DEFAULT_CONFIG.bankName,
        DEFAULT_CONFIG.bankAccountNumber,
        DEFAULT_CONFIG.bankAccountHolder,
        DEFAULT_CONFIG.ewalletProvider,
        DEFAULT_CONFIG.ewalletNumber,
        DEFAULT_CONFIG.ewalletHolder,
        DEFAULT_CONFIG.qrisLabel,
        DEFAULT_CONFIG.qrisImageUrl,
      ]
    );
  }

  ensured = true;
}

export async function getAdminPaymentConfig(db: Pool): Promise<AdminPaymentConfig> {
  await ensureAdminPaymentConfigTable(db);

  const [rows] = await db.query<RowDataPacket[]>(
    `SELECT bank_name, bank_account_number, bank_account_holder,
            ewallet_provider, ewallet_number, ewallet_holder,
            qris_label, qris_image_url
     FROM admin_payment_config
     WHERE id = 1
     LIMIT 1`
  );

  if (!Array.isArray(rows) || rows.length === 0) {
    return { ...DEFAULT_CONFIG };
  }

  const row = rows[0];
  return {
    bankName: String(row.bank_name || ""),
    bankAccountNumber: String(row.bank_account_number || ""),
    bankAccountHolder: String(row.bank_account_holder || ""),
    ewalletProvider: String(row.ewallet_provider || "dana"),
    ewalletNumber: String(row.ewallet_number || ""),
    ewalletHolder: String(row.ewallet_holder || ""),
    qrisLabel: String(row.qris_label || ""),
    qrisImageUrl: String(row.qris_image_url || "/payments/qris.png"),
  };
}

export async function updateAdminPaymentConfig(db: Pool, config: AdminPaymentConfig) {
  await ensureAdminPaymentConfigTable(db);

  await db.query(
    `UPDATE admin_payment_config
     SET bank_name = ?,
         bank_account_number = ?,
         bank_account_holder = ?,
         ewallet_provider = ?,
         ewallet_number = ?,
         ewallet_holder = ?,
         qris_label = ?,
         qris_image_url = ?
     WHERE id = 1`,
    [
      config.bankName,
      config.bankAccountNumber,
      config.bankAccountHolder,
      config.ewalletProvider,
      config.ewalletNumber,
      config.ewalletHolder,
      config.qrisLabel,
      config.qrisImageUrl,
    ]
  );
}
