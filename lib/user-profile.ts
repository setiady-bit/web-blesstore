import { Pool, RowDataPacket } from "mysql2/promise";

let ensured = false;

export async function ensureUserProfileColumns(db: Pool) {
  if (ensured) return;

  const [phoneRows] = await db.query<RowDataPacket[]>("SHOW COLUMNS FROM users LIKE 'phone'");
  if (!Array.isArray(phoneRows) || phoneRows.length === 0) {
    await db.query("ALTER TABLE users ADD COLUMN phone VARCHAR(50) NULL");
  }

  const [addressRows] = await db.query<RowDataPacket[]>("SHOW COLUMNS FROM users LIKE 'address'");
  if (!Array.isArray(addressRows) || addressRows.length === 0) {
    await db.query("ALTER TABLE users ADD COLUMN address TEXT NULL");
  }

  ensured = true;
}
