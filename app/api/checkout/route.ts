import { ResultSetHeader, RowDataPacket } from "mysql2";
import { NextResponse } from "next/server";
import { getDb } from "../../../lib/db";
import { ensureCommerceTables } from "../../../lib/commerce";
import { getSessionUserFromRequest } from "../../../lib/user-session";
import { ensureUserProfileColumns } from "../../../lib/user-profile";
import { ensureStockTables } from "../../../lib/stock";
import {
  isValidPaymentMethod,
  normalizePaymentProvider,
  PaymentMethod,
} from "../../../lib/payment";
import { getAdminStoreSettings } from "../../../lib/admin-store-settings";

type CheckoutBody = {
  customerPhone: string;
  shippingAddress: string;
  shippingMethod: "delivery" | "pickup";
  paymentMethod: PaymentMethod;
  paymentProvider?: string;
  paidAmount?: number;
  paymentReference?: string;
  payerName?: string;
  paymentProofUrl?: string;
  paidToNumber?: string;
  paidToName?: string;
};

type CartRow = RowDataPacket & {
  product_id: number;
  name: string;
  price: number;
  qty: number;
  image: string;
  size: string;
  color: string;
};

type VariantRow = RowDataPacket & {
  id: number;
  stock: number;
};

type Queryable = {
  query: <T extends RowDataPacket[] | ResultSetHeader = RowDataPacket[]>(
    sql: string,
    values?: Array<string | number | null>
  ) => Promise<[T, unknown]>;
};

const lockVariantRows = async (
  db: Queryable,
  productId: number,
  size: string,
  color: string
) => {
  const normalizedSize = (size || "").trim();
  const normalizedColor = (color || "").trim();
  const hasSize = normalizedSize.length > 0;
  const hasColor = normalizedColor.length > 0;

  let where = "product_id = ?";
  const params: Array<number | string> = [productId];

  if (hasSize) {
    where += " AND size = ?";
    params.push(normalizedSize);
  }
  if (hasColor) {
    where += " AND color = ?";
    params.push(normalizedColor);
  }

  const [rows] = await db.query<VariantRow[]>(
    `SELECT id, stock FROM stock_variants WHERE ${where} ORDER BY stock DESC, id ASC FOR UPDATE`,
    params
  );

  return Array.isArray(rows) ? rows : [];
};

const lockProductStock = async (db: Queryable, productId: number) => {
  const [productRows] = await db.query<RowDataPacket[]>(
    "SELECT stock FROM products WHERE id = ? LIMIT 1 FOR UPDATE",
    [productId]
  );
  if (!Array.isArray(productRows) || productRows.length === 0) return 0;
  return Math.max(0, Number(productRows[0].stock || 0));
};

const deductVariantStocks = async (
  db: Queryable,
  variants: VariantRow[],
  qty: number
) => {
  let remaining = qty;
  for (const variant of variants) {
    if (remaining <= 0) break;
    const current = Math.max(0, Number(variant.stock || 0));
    if (current <= 0) continue;

    const deduct = Math.min(current, remaining);
    await db.query<ResultSetHeader>(
      "UPDATE stock_variants SET stock = stock - ? WHERE id = ?",
      [deduct, Number(variant.id)]
    );
    remaining -= deduct;
  }
  return remaining;
};

export async function POST(req: Request) {
  const db = getDb();
  const conn = await db.getConnection();
  let transactionStarted = false;

  try {
    const session = getSessionUserFromRequest(req);
    if (!session) {
      return NextResponse.json({ ok: false, message: "Unauthorized" }, { status: 401 });
    }
    const body = (await req.json()) as CheckoutBody;
    if (!body?.customerPhone || !body?.paymentMethod || !body?.shippingMethod) {
      return NextResponse.json({ ok: false, message: "Data checkout tidak lengkap" }, { status: 400 });
    }
    if (body.shippingMethod !== "delivery" && body.shippingMethod !== "pickup") {
      return NextResponse.json({ ok: false, message: "Metode pengiriman tidak valid" }, { status: 400 });
    }
    const storeSettings = await getAdminStoreSettings(db);
    if (body.shippingMethod === "delivery" && !storeSettings.deliveryEnabled) {
      return NextResponse.json({ ok: false, message: "Layanan kurir BLESSTORE sedang tidak aktif" }, { status: 400 });
    }
    if (body.shippingMethod === "pickup" && !storeSettings.pickupEnabled) {
      return NextResponse.json({ ok: false, message: "Layanan ambil di toko sedang tidak aktif" }, { status: 400 });
    }
    if (body.paymentMethod === "cod" && !storeSettings.codEnabled) {
      return NextResponse.json({ ok: false, message: "Pembayaran COD sedang tidak aktif" }, { status: 400 });
    }
    if (body.shippingMethod === "delivery" && !body?.shippingAddress?.trim()) {
      return NextResponse.json({ ok: false, message: "Alamat wajib diisi untuk pengiriman diantar" }, { status: 400 });
    }
    if (!isValidPaymentMethod(body.paymentMethod)) {
      return NextResponse.json({ ok: false, message: "Metode pembayaran tidak valid" }, { status: 400 });
    }
    const paymentProvider = normalizePaymentProvider(body.paymentMethod, body.paymentProvider || "");
    if (body.paymentMethod === "ewallet" && !paymentProvider) {
      return NextResponse.json({ ok: false, message: "Provider e-wallet wajib dipilih" }, { status: 400 });
    }

    await ensureCommerceTables(db);
    await ensureUserProfileColumns(db);
    await ensureStockTables(db);
    await conn.beginTransaction();
    transactionStarted = true;

    const [userRows] = await conn.query(
      "SELECT id, name, email FROM users WHERE id = ? LIMIT 1",
      [session.id]
    );
    if (!Array.isArray(userRows) || userRows.length === 0) {
      return NextResponse.json({ ok: false, message: "User tidak ditemukan" }, { status: 404 });
    }
    const user = userRows[0] as { id: number; name: string; email: string };

    const normalizedShippingAddress =
      body.shippingMethod === "pickup"
        ? body?.shippingAddress?.trim() || "Ambil di toko langsung"
        : body.shippingAddress.trim();

    await conn.query("UPDATE users SET phone = ?, address = ? WHERE id = ?", [
      body.customerPhone.trim(),
      normalizedShippingAddress,
      session.id,
    ]);

    const [cartRows] = await conn.query<CartRow[]>(
      `SELECT product_id, name, price, qty, image, size, color
       FROM cart_items
       WHERE user_id = ?
       FOR UPDATE`,
      [session.id]
    );

    if (!Array.isArray(cartRows) || cartRows.length === 0) {
      return NextResponse.json({ ok: false, message: "Keranjang kosong" }, { status: 400 });
    }

    for (const item of cartRows) {
      const variants = await lockVariantRows(conn, item.product_id, item.size || "", item.color || "");
      if (variants.length > 0) {
        const available = variants.reduce((sum, v) => sum + Math.max(0, Number(v.stock || 0)), 0);
        if (item.qty > available) {
          throw new Error(`Stok ${item.name} tidak cukup. Tersedia ${available}.`);
        }
        continue;
      }

      const productStock = await lockProductStock(conn, item.product_id);
      if (item.qty > productStock) {
        throw new Error(`Stok ${item.name} tidak cukup. Tersedia ${productStock}.`);
      }
    }

    const subtotal = cartRows.reduce((acc, item) => acc + item.price * item.qty, 0);
    const shippingFee = body.shippingMethod === "delivery" ? storeSettings.deliveryFee : 0;
    const total = subtotal + shippingFee;

    const initialShippingStatus = body.shippingMethod === "pickup" ? "pickup_pending" : "not_shipped";
    const paidAmount = Math.max(0, Math.round(Number(body.paidAmount || 0)));
    const paymentReference = (body.paymentReference || "").trim();
    const paymentProofUrl = (body.paymentProofUrl || "").trim();
    const paidToNumber = (body.paidToNumber || "").trim();
    const paidToName = (body.paidToName || "").trim();

    let paymentAiScore = 0;
    let paymentAiResult = "unknown";
    let paymentNotes = "";
    let paymentStatus: "needs_review" | "cod" = "needs_review";
    const orderStatus = "pending" as const;
    const paymentVerifiedAt: Date | null = null;

    if (body.paymentMethod !== "cod") {
      if (!paymentProofUrl) {
        return NextResponse.json(
          { ok: false, message: "Bukti pembayaran wajib diupload sebelum membuat pesanan" },
          { status: 400 }
        );
      }
      paymentAiScore = 0;
      paymentAiResult = "manual_review";
      paymentNotes = "Bukti pembayaran sudah diupload. Menunggu konfirmasi admin.";
    } else {
      paymentStatus = "cod";
      paymentAiScore = 100;
      paymentAiResult = "likely_paid";
      paymentNotes = "Metode COD, pembayaran dilakukan saat barang diterima.";
    }

    const [orderResult] = await conn.query<ResultSetHeader>(
      `INSERT INTO orders
       (user_id, customer_name, customer_phone, customer_email, shipping_address, shipping_method, shipping_status, payment_method, payment_provider, payment_status, payment_ai_score, payment_ai_result, payment_reference, payment_paid_to_number, payment_paid_to_name, payment_paid_amount, payment_proof_url, payment_notes, payment_verified_at, subtotal, shipping_fee, total, status)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        session.id,
        user.name,
        body.customerPhone,
        user.email,
        normalizedShippingAddress,
        body.shippingMethod,
        initialShippingStatus,
        body.paymentMethod,
        paymentProvider || null,
        paymentStatus,
        paymentAiScore,
        paymentAiResult,
        paymentReference || null,
        paidToNumber || null,
        paidToName || null,
        paidAmount || null,
        paymentProofUrl || null,
        paymentNotes || null,
        paymentVerifiedAt,
        subtotal,
        shippingFee,
        total,
        orderStatus,
      ]
    );

    const orderId = Number(orderResult.insertId || 0);
    if (!orderId) {
      return NextResponse.json({ ok: false, message: "Gagal membuat order" }, { status: 500 });
    }

    for (const item of cartRows) {
      await conn.query(
        `INSERT INTO order_items
         (order_id, product_id, name, price, image, size, color, qty)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        [orderId, item.product_id, item.name, item.price, item.image || "", item.size || "", item.color || "", item.qty]
      );

      const variants = await lockVariantRows(conn, item.product_id, item.size || "", item.color || "");
      if (variants.length > 0) {
        const remaining = await deductVariantStocks(conn, variants, item.qty);
        if (remaining > 0) {
          throw new Error(`Stok ${item.name} tidak cukup saat finalisasi pesanan.`);
        }

        await conn.query<ResultSetHeader>(
          `UPDATE products
           SET stock = (
             SELECT COALESCE(SUM(stock), 0)
             FROM stock_variants
             WHERE product_id = ?
           )
           WHERE id = ?`,
          [item.product_id, item.product_id]
        );
      } else {
        await conn.query<ResultSetHeader>(
          "UPDATE products SET stock = GREATEST(stock - ?, 0) WHERE id = ?",
          [item.qty, item.product_id]
        );
      }
    }

    await conn.query("DELETE FROM cart_items WHERE user_id = ?", [session.id]);
    await conn.commit();

    return NextResponse.json({
      ok: true,
      message: "Order berhasil dibuat",
      data: { orderId, subtotal, shippingFee, total },
    });
  } catch (err) {
    if (transactionStarted) {
      await conn.rollback();
    }
    console.error("[api/checkout] POST error", err);
    const message = err instanceof Error ? err.message : "Server error";
    const status = message.toLowerCase().includes("stok") ? 409 : 500;
    return NextResponse.json({ ok: false, message }, { status });
  } finally {
    conn.release();
  }
}
