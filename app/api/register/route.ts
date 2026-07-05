import { NextResponse } from "next/server";
import { getDb } from "../../../lib/db";
import { hashPassword } from "../../../lib/auth";

type RegisterBody = {
  name: string;
  email: string;
  password: string;
};

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as RegisterBody;
    if (!body?.name || !body?.email || !body?.password) {
      return NextResponse.json({ ok: false, message: "Data tidak lengkap" }, { status: 400 });
    }

    const db = getDb();
    const [rows] = await db.query("SELECT id FROM users WHERE email = ? LIMIT 1", [body.email]);
    const exists = Array.isArray(rows) && rows.length > 0;
    if (exists) {
      return NextResponse.json({ ok: false, message: "Email sudah terdaftar" }, { status: 409 });
    }

    const passwordHash = await hashPassword(body.password);
    await db.query("INSERT INTO users (name, email, password_hash) VALUES (?, ?, ?)", [
      body.name,
      body.email,
      passwordHash,
    ]);

    return NextResponse.json({ ok: true, message: "Register berhasil" }, { status: 201 });
  } catch (err) {
    console.error("[api/register] POST error", err);
    return NextResponse.json({ ok: false, message: "Server error" }, { status: 500 });
  }
}
