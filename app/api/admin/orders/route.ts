import { RowDataPacket } from "mysql2";
import { NextResponse } from "next/server";
import { getDb } from "../../../../lib/db";
import { ensureCommerceTables } from "../../../../lib/commerce";

type OrderRow = RowDataPacket & {
  id: number;
  user_id: number;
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

type UpdateOrderBody = {
  id: number;
  status?: "pending" | "paid" | "processing" | "shipped" | "completed" | "cancelled";
  paymentStatus?: "unpaid" | "needs_review" | "verified" | "rejected" | "cod";
  shippingStatus?: "not_shipped" | "ready_to_ship" | "shipped" | "delivered" | "pickup_pending" | "ready_for_pickup" | "picked_up" | "cancelled";
  shippingCarrier?: string;
  shippingTrackingNumber?: string;
  shippingNotes?: string;
};

const allowedStatuses = new Set(["pending", "paid", "processing", "shipped", "completed", "cancelled"]);
const allowedPaymentStatuses = new Set(["unpaid", "needs_review", "verified", "rejected", "cod"]);
const allowedShippingStatuses = new Set([
  "not_shipped",
  "ready_to_ship",
  "shipped",
  "delivered",
  "pickup_pending",
  "ready_for_pickup",
  "picked_up",
  "cancelled",
]);

export async function GET(req: Request) {
  try {
    const url = new URL(req.url);
    const status = (url.searchParams.get("status") || "").trim();
    const paymentStatus = (url.searchParams.get("paymentStatus") || "").trim();
    const shippingStatus = (url.searchParams.get("shippingStatus") || "").trim();
    const shippingMethod = (url.searchParams.get("shippingMethod") || "").trim();
    const dateFrom = (url.searchParams.get("dateFrom") || "").trim();
    const dateTo = (url.searchParams.get("dateTo") || "").trim();
    const q = (url.searchParams.get("q") || "").trim().toLowerCase();
    const exportType = (url.searchParams.get("export") || "").trim().toLowerCase();
    const page = Math.max(1, Number(url.searchParams.get("page") || 1));
    const pageSize = Math.min(50, Math.max(5, Number(url.searchParams.get("pageSize") || 10)));

    const db = getDb();
    await ensureCommerceTables(db);

    const where: string[] = [];
    const params: Array<string | number> = [];

    if (status && status !== "all") {
      where.push("status = ?");
      params.push(status);
    }
    if (paymentStatus && paymentStatus !== "all") {
      where.push("payment_status = ?");
      params.push(paymentStatus);
    }
    if (shippingStatus && shippingStatus !== "all") {
      where.push("shipping_status = ?");
      params.push(shippingStatus);
    }
    if (shippingMethod && shippingMethod !== "all") {
      where.push("shipping_method = ?");
      params.push(shippingMethod);
    }
    if (q) {
      where.push("(LOWER(customer_name) LIKE ? OR LOWER(customer_email) LIKE ? OR LOWER(customer_phone) LIKE ? OR CAST(id AS CHAR) LIKE ?)");
      const like = `%${q}%`;
      params.push(like, like, like, like);
    }
    if (/^\d{4}-\d{2}-\d{2}$/.test(dateFrom)) {
      where.push("created_at >= ?");
      params.push(`${dateFrom} 00:00:00`);
    }
    if (/^\d{4}-\d{2}-\d{2}$/.test(dateTo)) {
      where.push("created_at < DATE_ADD(?, INTERVAL 1 DAY)");
      params.push(`${dateTo} 00:00:00`);
    }

    const whereSql = where.length > 0 ? `WHERE ${where.join(" AND ")}` : "";
    const [countRows] = await db.query<Array<RowDataPacket & { total: number }>>(
      `SELECT COUNT(*) AS total FROM orders ${whereSql}`,
      params
    );
    const total = Number((countRows?.[0] as { total?: number })?.total || 0);

    const [summaryRows] = await db.query<Array<RowDataPacket & {
      new_orders: number;
      processing_orders: number;
      completed_orders: number;
      revenue: number;
    }>>(
      `SELECT
         SUM(CASE WHEN status = 'pending' THEN 1 ELSE 0 END) AS new_orders,
         SUM(CASE WHEN status IN ('paid','processing') THEN 1 ELSE 0 END) AS processing_orders,
         SUM(CASE WHEN status = 'completed' THEN 1 ELSE 0 END) AS completed_orders,
         COALESCE(SUM(CASE WHEN status <> 'cancelled' THEN total ELSE 0 END), 0) AS revenue
       FROM orders`
    );
    const summaryRow = summaryRows?.[0];
    const summary = {
      newOrders: Number(summaryRow?.new_orders || 0),
      processingOrders: Number(summaryRow?.processing_orders || 0),
      completedOrders: Number(summaryRow?.completed_orders || 0),
      revenue: Number(summaryRow?.revenue || 0),
    };
    const totalPages = Math.max(1, Math.ceil(total / pageSize));
    const currentPage = Math.min(page, totalPages);
    const offset = (currentPage - 1) * pageSize;

    const orderQueryParams = [...params];

    let orderSql = `SELECT id, user_id, customer_name, customer_phone, customer_email, shipping_address, shipping_method,
                           shipping_carrier, shipping_tracking_number, shipping_status, shipping_notes, shipped_at, delivered_at,
                           payment_method,
                           payment_provider, payment_status, payment_ai_score, payment_ai_result, payment_reference,
                           payment_paid_to_number, payment_paid_to_name, payment_paid_amount, payment_proof_url, payment_notes, payment_verified_at,
                           subtotal, shipping_fee, total, status, created_at
                    FROM orders
                    ${whereSql}
                    ORDER BY id DESC`;

    if (exportType !== "csv") {
      orderSql += " LIMIT ? OFFSET ?";
      orderQueryParams.push(pageSize, offset);
    }

    const [orderRows] = await db.query<OrderRow[]>(orderSql, orderQueryParams);

    const orders = Array.isArray(orderRows) ? orderRows : [];
    const ids = orders.map((o) => o.id);

    let itemsByOrder = new Map<number, OrderItemRow[]>();
    if (ids.length > 0) {
      const placeholders = ids.map(() => "?").join(",");
      const [itemRows] = await db.query<OrderItemRow[]>(
        `SELECT order_id, product_id, name, price, image, size, color, qty
         FROM order_items
         WHERE order_id IN (${placeholders})
         ORDER BY id ASC`,
        ids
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
        userId: o.user_id,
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
        subtotal: o.subtotal,
        shippingFee: o.shipping_fee,
        total: o.total,
        status: o.status,
        createdAt: o.created_at,
        items: (itemsByOrder.get(o.id) || []).map((it) => ({
          productId: it.product_id,
          name: it.name,
          price: it.price,
          image: it.image || "",
          size: it.size || "",
          color: it.color || "",
          qty: it.qty,
        })),
      }));

    if (exportType === "csv") {
      const headers = [
        "order_id",
        "tanggal",
        "customer_name",
        "customer_email",
        "customer_phone",
        "shipping_method",
        "shipping_carrier",
        "shipping_tracking_number",
        "shipping_status",
        "payment_method",
        "status",
        "subtotal",
        "shipping_fee",
        "total",
      ];
      const rows = data.map((o) =>
        [
          o.id,
          new Date(o.createdAt).toISOString(),
          o.customerName,
          o.customerEmail,
          o.customerPhone,
          o.shippingMethod,
          o.shippingCarrier,
          o.shippingTrackingNumber,
          o.shippingStatus,
          o.paymentMethod,
          o.status,
          o.subtotal,
          o.shippingFee,
          o.total,
        ]
          .map((cell) => {
            const val = String(cell ?? "");
            return `"${val.replace(/"/g, '""')}"`;
          })
          .join(",")
      );
      const csv = [headers.join(","), ...rows].join("\n");
      return new Response(csv, {
        status: 200,
        headers: {
          "Content-Type": "text/csv; charset=utf-8",
          "Content-Disposition": `attachment; filename=\"orders-${new Date().toISOString().slice(0, 10)}.csv\"`,
        },
      });
    }

    return NextResponse.json({
      ok: true,
      data,
      summary,
      pagination: {
        page: currentPage,
        pageSize,
        total,
        totalPages,
      },
    });
  } catch (err) {
    console.error("[api/admin/orders] GET error", err);
    return NextResponse.json({ ok: false, message: "Server error" }, { status: 500 });
  }
}

export async function PATCH(req: Request) {
  try {
    const body = (await req.json()) as UpdateOrderBody;
    if (!body?.id) {
      return NextResponse.json({ ok: false, message: "Data update tidak valid" }, { status: 400 });
    }
    if (
      !body.status &&
      !body.paymentStatus &&
      typeof body.shippingStatus !== "string" &&
      typeof body.shippingCarrier !== "string" &&
      typeof body.shippingTrackingNumber !== "string" &&
      typeof body.shippingNotes !== "string"
    ) {
      return NextResponse.json({ ok: false, message: "Tidak ada data yang diubah" }, { status: 400 });
    }
    if (body.status && !allowedStatuses.has(body.status)) {
      return NextResponse.json({ ok: false, message: "Status order tidak valid" }, { status: 400 });
    }
    if (body.paymentStatus && !allowedPaymentStatuses.has(body.paymentStatus)) {
      return NextResponse.json({ ok: false, message: "Status pembayaran tidak valid" }, { status: 400 });
    }
    if (body.shippingStatus && !allowedShippingStatuses.has(body.shippingStatus)) {
      return NextResponse.json({ ok: false, message: "Status pengiriman tidak valid" }, { status: 400 });
    }

    const db = getDb();
    await ensureCommerceTables(db);

    const sets: string[] = [];
    const values: Array<string | number | null> = [];

    if (body.status) {
      sets.push("status = ?");
      values.push(body.status);
    }
    if (body.paymentStatus) {
      sets.push("payment_status = ?");
      values.push(body.paymentStatus);
      if (body.paymentStatus === "verified") {
        sets.push("payment_verified_at = NOW()");
        if (!body.status) {
          sets.push("status = CASE WHEN status = 'pending' THEN 'paid' ELSE status END");
        }
      } else if (body.paymentStatus === "unpaid" || body.paymentStatus === "rejected") {
        sets.push("payment_verified_at = NULL");
      }
    }
    if (typeof body.shippingCarrier === "string") {
      sets.push("shipping_carrier = ?");
      values.push(body.shippingCarrier.trim() || null);
    }
    if (typeof body.shippingTrackingNumber === "string") {
      sets.push("shipping_tracking_number = ?");
      values.push(body.shippingTrackingNumber.trim() || null);
    }
    if (typeof body.shippingNotes === "string") {
      sets.push("shipping_notes = ?");
      values.push(body.shippingNotes.trim() || null);
    }
    if (body.shippingStatus) {
      sets.push("shipping_status = ?");
      values.push(body.shippingStatus);

      if (body.shippingStatus === "shipped") {
        sets.push("shipped_at = NOW()");
        if (!body.status) {
          sets.push("status = CASE WHEN status IN ('paid','processing') THEN 'shipped' ELSE status END");
        }
      } else if (body.shippingStatus === "delivered" || body.shippingStatus === "picked_up") {
        sets.push("delivered_at = NOW()");
        if (!body.status) {
          sets.push("status = CASE WHEN status <> 'cancelled' THEN 'completed' ELSE status END");
        }
      }
    }

    const [result] = await db.query(`UPDATE orders SET ${sets.join(", ")} WHERE id = ?`, [...values, body.id]);
    const affectedRows = (result as { affectedRows?: number }).affectedRows || 0;
    if (affectedRows === 0) {
      return NextResponse.json({ ok: false, message: "Order tidak ditemukan" }, { status: 404 });
    }

    return NextResponse.json({ ok: true, message: "Status order diperbarui" });
  } catch (err) {
    console.error("[api/admin/orders] PATCH error", err);
    return NextResponse.json({ ok: false, message: "Server error" }, { status: 500 });
  }
}
