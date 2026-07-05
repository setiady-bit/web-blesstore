import { NextResponse } from "next/server";
import { getDb } from "../../../../lib/db";
import { verifyPassword } from "../../../../lib/auth";

type LoginBody = {
  email: string;
  password: string;
};

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as LoginBody;
    if (!body?.email || !body?.password) {
      return NextResponse.json({ ok: false, message: "Data tidak lengkap" }, { status: 400 });
    }

    const db = getDb();
    const [rows] = await db.query("SELECT id, email, password_hash FROM admins WHERE email = ? LIMIT 1", [
      body.email,
    ]);

    if (!Array.isArray(rows) || rows.length === 0) {
      return NextResponse.json({ ok: false, message: "Email atau password salah" }, { status: 401 });
    }

    const admin = rows[0] as { id: number; email: string; password_hash: string };
    const valid = await verifyPassword(body.password, admin.password_hash);
    if (!valid) {
      return NextResponse.json({ ok: false, message: "Email atau password salah" }, { status: 401 });
    }

    return NextResponse.json({ ok: true, message: "Login admin berhasil" });
  } catch (err) {
    console.error("[api/admin/login] POST error", err);
    return NextResponse.json({ ok: false, message: "Server error" }, { status: 500 });
  }
}
