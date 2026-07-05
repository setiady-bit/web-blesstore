import { NextResponse } from "next/server";
import { getDb } from "../../../lib/db";
import { getAdminPaymentConfig } from "../../../lib/admin-payment-config";

export async function GET() {
  try {
    const db = getDb();
    const config = await getAdminPaymentConfig(db);
    return NextResponse.json({ ok: true, data: config });
  } catch (err) {
    console.error("[api/payment-config] GET error", err);
    return NextResponse.json({ ok: false, message: "Server error" }, { status: 500 });
  }
}
