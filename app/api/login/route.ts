import { NextResponse } from "next/server";
import { getDb } from "../../../lib/db";
import { verifyPassword } from "../../../lib/auth";
import { createSessionToken, getSessionCookieOptions, USER_SESSION_COOKIE } from "../../../lib/user-session";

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
    const [rows] = await db.query("SELECT id, name, email, password_hash FROM users WHERE email = ? LIMIT 1", [
      body.email,
    ]);

    if (!Array.isArray(rows) || rows.length === 0) {
      return NextResponse.json({ ok: false, message: "Email atau password salah" }, { status: 401 });
    }

    const user = rows[0] as { id: number; name: string; email: string; password_hash: string };
    const valid = await verifyPassword(body.password, user.password_hash);
    if (!valid) {
      return NextResponse.json({ ok: false, message: "Email atau password salah" }, { status: 401 });
    }

    const token = createSessionToken({ id: user.id, name: user.name, email: user.email });
    const res = NextResponse.json({ ok: true, message: "Login berhasil", user: { id: user.id, name: user.name } });
    res.cookies.set(USER_SESSION_COOKIE, token, getSessionCookieOptions());
    return res;
  } catch (err) {
    console.error("[api/login] POST error", err);
    return NextResponse.json({ ok: false, message: "Server error" }, { status: 500 });
  }
}
