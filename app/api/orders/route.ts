import { RowDataPacket } from "mysql2";
import { NextResponse } from "next/server";
import { getDb } from "../../../lib/db";
import { ensureCommerceTables } from "../../../lib/commerce";
import { getSessionUserFromRequest } from "../../../lib/user-session";

type OrderRow = RowDataPacket & {
  id: number;
  customer_name: string;
  customer_phone: string;
  customer_email: string;
  shipping_address: string;
  shipping_method: string;
  shipping_carrier: string;
  shipping_tracking_number: string;
  shipping_status: string;
  shipping_notes: string;
  shipped_at: string;
  delivered_at: string;
  payment_method: string;
  payment_provider: string;
  payment_status: string;
  payment_ai_score: number;
  payment_ai_result: string;
  payment_reference: string;
  payment_paid_to_number: string;
  payment_paid_to_name: string;
  payment_paid_amount: number;
  payment_proof_url: string;
  payment_notes: string;
  payment_verified_at: string;
  subtotal: number;
  shipping_fee: number;
  total: number;
  status: string;
  created_at: string;
};

type OrderItemRow = RowDataPacket & {
  order_id: number;
  product_id: number;
  name: string;
  price: number;
  image: string;
  size: string;
  color: string;
  qty: number;
};

export async function GET(req: Request) {
  try {
    const session = getSessionUserFromRequest(req);
    if (!session) {
      return NextResponse.json({ ok: false, message: "Unauthorized" }, { status: 401 });
    }

    const db = getDb();
    await ensureCommerceTables(db);

    const [orderRows] = await db.query<OrderRow[]>(
      `SELECT id, customer_name, customer_phone, customer_email, shipping_address, shipping_method,
              shipping_carrier, shipping_tracking_number, shipping_status, shipping_notes, shipped_at, delivered_at, payment_method,
              payment_provider, payment_status, payment_ai_score, payment_ai_result, payment_reference,
              payment_paid_to_number, payment_paid_to_name, payment_paid_amount, payment_proof_url, payment_notes, payment_verified_at,
              subtotal, shipping_fee, total, status, created_at
       FROM orders
       WHERE user_id = ?
       ORDER BY id DESC`,
      [session.id]
    );

    const orders = Array.isArray(orderRows) ? orderRows : [];
    const orderIds = orders.map((o) => o.id);

    let itemsByOrder = new Map<number, OrderItemRow[]>();
    if (orderIds.length > 0) {
      const placeholders = orderIds.map(() => "?").join(",");
      const [itemRows] = await db.query<OrderItemRow[]>(
        `SELECT order_id, product_id, name, price, image, size, color, qty
         FROM order_items
         WHERE order_id IN (${placeholders})
         ORDER BY id ASC`,
        orderIds
      );

      itemsByOrder = (itemRows || []).reduce((acc, row) => {
        const list = acc.get(row.order_id) || [];
        list.push(row);
        acc.set(row.order_id, list);
        return acc;
      }, new Map<number, OrderItemRow[]>());
    }

    const data = orders.map((o) => ({
      id: o.id,
      customerName: o.customer_name,
      customerPhone: o.customer_phone,
      customerEmail: o.customer_email,
      shippingAddress: o.shipping_address,
      shippingMethod: o.shipping_method || "delivery",
      shippingCarrier: o.shipping_carrier || "",
      shippingTrackingNumber: o.shipping_tracking_number || "",
      shippingStatus: o.shipping_status || "not_shipped",
      shippingNotes: o.shipping_notes || "",
      shippedAt: o.shipped_at || null,
      deliveredAt: o.delivered_at || null,
      paymentMethod: o.payment_method,
      paymentProvider: o.payment_provider || "",
      paymentStatus: o.payment_status || "unpaid",
      paymentAiScore: Number(o.payment_ai_score || 0),
      paymentAiResult: o.payment_ai_result || "unknown",
      paymentReference: o.payment_reference || "",
      paymentPaidToNumber: o.payment_paid_to_number || "",
      paymentPaidToName: o.payment_paid_to_name || "",
      paymentPaidAmount: Number(o.payment_paid_amount || 0),
      paymentProofUrl: o.payment_proof_url || "",
      paymentNotes: o.payment_notes || "",
      paymentVerifiedAt: o.payment_verified_at || null,
      subtotal: Number(o.subtotal || 0),
      shippingFee: Number(o.shipping_fee || 0),
      total: Number(o.total || 0),
      status: o.status,
      createdAt: o.created_at,
      items: (itemsByOrder.get(o.id) || []).map((it) => ({
        productId: it.product_id,
        name: it.name,
        price: Number(it.price || 0),
        image: it.image || "",
        size: it.size || "",
        color: it.color || "",
        qty: Number(it.qty || 0),
      })),
    }));

    return NextResponse.json({ ok: true, data });
  } catch (err) {
    console.error("[api/orders] GET error", err);
    return NextResponse.json({ ok: false, message: "Server error" }, { status: 500 });
  }
}
