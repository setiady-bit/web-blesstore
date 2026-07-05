import crypto from "crypto";
import fs from "fs/promises";
import path from "path";
import { NextResponse } from "next/server";
import { getSessionUserFromRequest } from "../../../../lib/user-session";

const MAX_FILE_SIZE = 5 * 1024 * 1024;
const ALLOWED_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);

export async function POST(req: Request) {
  try {
    const session = getSessionUserFromRequest(req);
    if (!session) {
      return NextResponse.json({ ok: false, message: "Unauthorized" }, { status: 401 });
    }

    const formData = await req.formData();
    const file = formData.get("file");

    if (!(file instanceof File)) {
      return NextResponse.json({ ok: false, message: "File bukti tidak ditemukan" }, { status: 400 });
    }

    if (!ALLOWED_TYPES.has(file.type)) {
      return NextResponse.json({ ok: false, message: "Format file harus JPG, PNG, atau WEBP" }, { status: 400 });
    }

    if (file.size > MAX_FILE_SIZE) {
      return NextResponse.json({ ok: false, message: "Ukuran file maksimal 5MB" }, { status: 400 });
    }

    const ext = file.type === "image/png" ? "png" : file.type === "image/webp" ? "webp" : "jpg";
    const now = new Date();
    const datePath = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
    const safeName = `${Date.now()}-${session.id}-${crypto.randomBytes(6).toString("hex")}.${ext}`;

    const uploadDir = path.join(process.cwd(), "public", "uploads", "payment-proofs", datePath);
    await fs.mkdir(uploadDir, { recursive: true });

    const bytes = await file.arrayBuffer();
    await fs.writeFile(path.join(uploadDir, safeName), Buffer.from(bytes));

    const url = `/uploads/payment-proofs/${datePath}/${safeName}`;
    return NextResponse.json({ ok: true, data: { url } });
  } catch (err) {
    console.error("[api/uploads/payment-proof] POST error", err);
    return NextResponse.json({ ok: false, message: "Gagal upload bukti pembayaran" }, { status: 500 });
  }
}
