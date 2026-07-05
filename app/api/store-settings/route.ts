import { NextResponse } from "next/server";
import { getDb } from "../../../lib/db";
import { getAdminStoreSettings } from "../../../lib/admin-store-settings";

export async function GET() {
  try {
    const db = getDb();
    const settings = await getAdminStoreSettings(db);
    return NextResponse.json({
      ok: true,
      data: {
        storeName: settings.storeName,
        storeTagline: settings.storeTagline,
        serviceArea: settings.serviceArea,
        storeAddress: settings.storeAddress,
        whatsappNumber: settings.whatsappNumber,
        operationalHours: settings.operationalHours,
        deliveryFee: settings.deliveryFee,
        deliveryEnabled: settings.deliveryEnabled,
        pickupEnabled: settings.pickupEnabled,
        codEnabled: settings.codEnabled,
      },
    });
  } catch (err) {
    console.error("[api/store-settings] GET error", err);
    return NextResponse.json({ ok: false, message: "Server error" }, { status: 500 });
  }
}
