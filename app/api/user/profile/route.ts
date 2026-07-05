import { NextResponse } from "next/server";
import { getDb } from "../../../../lib/db";
import { getSessionUserFromRequest } from "../../../../lib/user-session";
import { ensureUserProfileColumns } from "../../../../lib/user-profile";

type ProfilePatchBody = {
  phone?: string;
  address?: string;
};

export async function GET(req: Request) {
  try {
    const session = getSessionUserFromRequest(req);
    if (!session) {
      return NextResponse.json({ ok: false, message: "Unauthorized" }, { status: 401 });
    }

    const db = getDb();
    await ensureUserProfileColumns(db);
    const [rows] = await db.query(
      "SELECT id, name, email, phone, address FROM users WHERE id = ? LIMIT 1",
      [session.id]
    );

    if (!Array.isArray(rows) || rows.length === 0) {
      return NextResponse.json({ ok: false, message: "User tidak ditemukan" }, { status: 404 });
    }

    const user = rows[0] as { id: number; name: string; email: string; phone?: string; address?: string };
    return NextResponse.json({
      ok: true,
      data: {
        id: user.id,
        name: user.name,
        email: user.email,
        phone: user.phone || "",
        address: user.address || "",
      },
    });
  } catch (err) {
    console.error("[api/user/profile] GET error", err);
    return NextResponse.json({ ok: false, message: "Server error" }, { status: 500 });
  }
}

export async function PATCH(req: Request) {
  try {
    const session = getSessionUserFromRequest(req);
    if (!session) {
      return NextResponse.json({ ok: false, message: "Unauthorized" }, { status: 401 });
    }

    const body = (await req.json()) as ProfilePatchBody;
    const phone = (body.phone || "").trim();
    const address = (body.address || "").trim();

    const db = getDb();
    await ensureUserProfileColumns(db);
    await db.query("UPDATE users SET phone = ?, address = ? WHERE id = ?", [phone, address, session.id]);

    return NextResponse.json({ ok: true, message: "Profil diperbarui" });
  } catch (err) {
    console.error("[api/user/profile] PATCH error", err);
    return NextResponse.json({ ok: false, message: "Server error" }, { status: 500 });
  }
}
