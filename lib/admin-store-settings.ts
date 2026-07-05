import { Pool, RowDataPacket } from "mysql2/promise";

export type AdminStoreSettings = {
  storeName: string;
  storeTagline: string;
  serviceArea: string;
  storeAddress: string;
  whatsappNumber: string;
  operationalHours: string;
  deliveryFee: number;
  deliveryEnabled: boolean;
  pickupEnabled: boolean;
  codEnabled: boolean;
};

const DEFAULT_SETTINGS: AdminStoreSettings = {
  storeName: "BLESSTORE",
  storeTagline: "Belanja dari rumah untuk area Kecamatan Toba",
  serviceArea: "Kecamatan Toba",
  storeAddress: "",
  whatsappNumber: "",
  operationalHours: "09.00 - 21.00 WIB",
  deliveryFee: 30000,
  deliveryEnabled: true,
  pickupEnabled: true,
  codEnabled: true,
};

let ensured = false;

export async function ensureAdminStoreSettingsTable(db: Pool) {
  if (ensured) return;

  await db.query(`
    CREATE TABLE IF NOT EXISTS admin_store_settings (
      id TINYINT UNSIGNED NOT NULL PRIMARY KEY,
      store_name VARCHAR(120) NULL,
      store_tagline VARCHAR(255) NULL,
      service_area VARCHAR(120) NULL,
      store_address TEXT NULL,
      whatsapp_number VARCHAR(50) NULL,
      operational_hours VARCHAR(120) NULL,
      delivery_fee INT NOT NULL DEFAULT 30000,
      delivery_enabled TINYINT(1) NOT NULL DEFAULT 1,
      pickup_enabled TINYINT(1) NOT NULL DEFAULT 1,
      cod_enabled TINYINT(1) NOT NULL DEFAULT 1,
      updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
    )
  `);

  const [rows] = await db.query<RowDataPacket[]>("SELECT id FROM admin_store_settings WHERE id = 1 LIMIT 1");
  if (!Array.isArray(rows) || rows.length === 0) {
    await db.query(
      `INSERT INTO admin_store_settings
       (id, store_name, store_tagline, service_area, store_address, whatsapp_number, operational_hours,
        delivery_fee, delivery_enabled, pickup_enabled, cod_enabled)
       VALUES (1, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        DEFAULT_SETTINGS.storeName,
        DEFAULT_SETTINGS.storeTagline,
        DEFAULT_SETTINGS.serviceArea,
        DEFAULT_SETTINGS.storeAddress,
        DEFAULT_SETTINGS.whatsappNumber,
        DEFAULT_SETTINGS.operationalHours,
        DEFAULT_SETTINGS.deliveryFee,
        DEFAULT_SETTINGS.deliveryEnabled ? 1 : 0,
        DEFAULT_SETTINGS.pickupEnabled ? 1 : 0,
        DEFAULT_SETTINGS.codEnabled ? 1 : 0,
      ]
    );
  }

  ensured = true;
}

export async function getAdminStoreSettings(db: Pool): Promise<AdminStoreSettings> {
  await ensureAdminStoreSettingsTable(db);

  const [rows] = await db.query<RowDataPacket[]>(
    `SELECT store_name, store_tagline, service_area, store_address, whatsapp_number, operational_hours,
            delivery_fee, delivery_enabled, pickup_enabled, cod_enabled
     FROM admin_store_settings
     WHERE id = 1
     LIMIT 1`
  );

  if (!Array.isArray(rows) || rows.length === 0) return { ...DEFAULT_SETTINGS };

  const row = rows[0];
  return {
    storeName: String(row.store_name || DEFAULT_SETTINGS.storeName),
    storeTagline: String(row.store_tagline || DEFAULT_SETTINGS.storeTagline),
    serviceArea: String(row.service_area || DEFAULT_SETTINGS.serviceArea),
    storeAddress: String(row.store_address || ""),
    whatsappNumber: String(row.whatsapp_number || ""),
    operationalHours: String(row.operational_hours || DEFAULT_SETTINGS.operationalHours),
    deliveryFee: Number(row.delivery_fee || DEFAULT_SETTINGS.deliveryFee),
    deliveryEnabled: Boolean(row.delivery_enabled),
    pickupEnabled: Boolean(row.pickup_enabled),
    codEnabled: Boolean(row.cod_enabled),
  };
}

export async function updateAdminStoreSettings(db: Pool, settings: AdminStoreSettings) {
  await ensureAdminStoreSettingsTable(db);

  await db.query(
    `UPDATE admin_store_settings
     SET store_name = ?,
         store_tagline = ?,
         service_area = ?,
         store_address = ?,
         whatsapp_number = ?,
         operational_hours = ?,
         delivery_fee = ?,
         delivery_enabled = ?,
         pickup_enabled = ?,
         cod_enabled = ?
     WHERE id = 1`,
    [
      settings.storeName,
      settings.storeTagline,
      settings.serviceArea,
      settings.storeAddress,
      settings.whatsappNumber,
      settings.operationalHours,
      Math.max(0, Math.floor(Number(settings.deliveryFee) || 0)),
      settings.deliveryEnabled ? 1 : 0,
      settings.pickupEnabled ? 1 : 0,
      settings.codEnabled ? 1 : 0,
    ]
  );
}
