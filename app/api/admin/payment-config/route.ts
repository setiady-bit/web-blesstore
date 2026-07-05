import { NextResponse } from "next/server";
import { getDb } from "../../../../lib/db";
import {
  AdminPaymentConfig,
  getAdminPaymentConfig,
  updateAdminPaymentConfig,
} from "../../../../lib/admin-payment-config";

export async function GET() {
  try {
    const db = getDb();
    const config = await getAdminPaymentConfig(db);
    return NextResponse.json({ ok: true, data: config });
  } catch (err) {
    console.error("[api/admin/payment-config] GET error", err);
    return NextResponse.json({ ok: false, message: "Server error" }, { status: 500 });
  }
}

export async function PUT(req: Request) {
  try {
    const body = (await req.json()) as Partial<AdminPaymentConfig>;
    const next: AdminPaymentConfig = {
      bankName: String(body.bankName || "").trim(),
      bankAccountNumber: String(body.bankAccountNumber || "").trim(),
      bankAccountHolder: String(body.bankAccountHolder || "").trim(),
      ewalletProvider: String(body.ewalletProvider || "dana").trim().toLowerCase(),
      ewalletNumber: String(body.ewalletNumber || "").trim(),
      ewalletHolder: String(body.ewalletHolder || "").trim(),
      qrisLabel: String(body.qrisLabel || "").trim(),
      qrisImageUrl: String(body.qrisImageUrl || "/payments/qris.png").trim() || "/payments/qris.png",
    };

    const db = getDb();
    await updateAdminPaymentConfig(db, next);

    return NextResponse.json({ ok: true, message: "Konfigurasi pembayaran admin disimpan" });
  } catch (err) {
    console.error("[api/admin/payment-config] PUT error", err);
    return NextResponse.json({ ok: false, message: "Server error" }, { status: 500 });
  }
}
