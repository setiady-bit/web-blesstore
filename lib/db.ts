import mysql, { Pool } from "mysql2/promise";

let pool: Pool | null = null;

export function getDb() {
  if (!pool) {
    pool = mysql.createPool({
      host: process.env.DB_HOST || "localhost",
      user: process.env.DB_USER || "root",
      password: process.env.DB_PASS || "",
      database: process.env.DB_NAME || "db_blesstore",
      port: Number(process.env.DB_PORT || 3306),
      connectionLimit: 10,
    });
  }
  return pool;
}
