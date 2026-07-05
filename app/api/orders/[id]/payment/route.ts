import { RowDataPacket } from "mysql2";
import { NextResponse } from "next/server";
import { getDb } from "../../../../../lib/db";
import { ensureCommerceTables } from "../../../../../lib/commerce";
import { getSessionUserFromRequest } from "../../../../../lib/user-session";
import {
  isValidPaymentMethod,
  normalizePaymentProvider,
  verifyPaymentByRules,
  PaymentMethod,
} from "../../../../../lib/payment";
import { getAdminPaymentConfig } from "../../../../../lib/admin-payment-config";

type Params = {
  params: Promise<{ id: string }>;
};

type SubmitPaymentBody = {
  paidAmount: number;
  reference: string;
  payerName: string;
  proofUrl: string;
  paymentProvider?: string;
  paidToNumber?: string;
  paidToName?: string;
};

type OrderRow = RowDataPacket & {
  id: number;
  user_id: number;
  payment_method: string;
  payment_provider: string;
  total: number;
  status: string;
};

export async function POST(req: Request, { params }: Params) {
  try {
    const session = getSessionUserFromRequest(req);
    if (!session) {
      return NextResponse.json({ ok: false, message: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;
    const orderId = Number(id);
    if (!orderId) {
      return NextResponse.json({ ok: false, message: "Order tidak valid" }, { status: 400 });
    }

    const body = (await req.json()) as SubmitPaymentBody;
    const paidAmount = Math.max(0, Math.round(Number(body?.paidAmount || 0)));
    const reference = (body?.reference || "").trim();
    const payerName = (body?.payerName || "").trim();
    const proofUrl = (body?.proofUrl || "").trim();
    const paidToNumber = (body?.paidToNumber || "").trim();
    const paidToName = (body?.paidToName || "").trim();

    if (!paidAmount || !reference || !payerName) {
      return NextResponse.json(
        { ok: false, message: "Data pembayaran belum lengkap" },
        { status: 400 }
      );
    }

    const db = getDb();
    await ensureCommerceTables(db);

    const [rows] = await db.query<OrderRow[]>(
      `SELECT id, user_id, payment_method, payment_provider, total, status
       FROM orders
       WHERE id = ? AND user_id = ?
       LIMIT 1`,
      [orderId, session.id]
    );

    if (!Array.isArray(rows) || rows.length === 0) {
      return NextResponse.json({ ok: false, message: "Order tidak ditemukan" }, { status: 404 });
    }

    const order = rows[0];
    if (!isValidPaymentMethod(order.payment_method)) {
      return NextResponse.json({ ok: false, message: "Metode pembayaran order tidak didukung" }, { status: 400 });
    }

    const paymentMethod = order.payment_method as PaymentMethod;
    const paymentProvider = normalizePaymentProvider(
      paymentMethod,
      body?.paymentProvider || order.payment_provider || ""
    );
    const paymentConfig = await getAdminPaymentConfig(db);
    const expectedToNumber =
      paymentMethod === "transfer_bank"
        ? paymentConfig.bankAccountNumber
        : paymentMethod === "ewallet"
          ? paymentConfig.ewalletNumber
          : paymentConfig.qrisLabel || paymentConfig.ewalletNumber || paymentConfig.bankAccountNumber;
    const expectedToName =
      paymentMethod === "transfer_bank"
        ? paymentConfig.bankAccountHolder
        : paymentMethod === "ewallet"
          ? paymentConfig.ewalletHolder
          : paymentConfig.qrisLabel || paymentConfig.bankAccountHolder || paymentConfig.ewalletHolder;
    if (!expectedToNumber || !expectedToName) {
      return NextResponse.json(
        { ok: false, message: "Tujuan pembayaran admin belum diatur lengkap." },
        { status: 503 }
      );
    }

    const verification = verifyPaymentByRules({
      paymentMethod,
      paymentProvider,
      orderTotal: Number(order.total || 0),
      paidAmount,
      reference,
      payerName,
      proofUrl,
      paidToNumber,
      paidToName,
      expectedToNumber,
      expectedToName,
    });

    const nextOrderStatus = verification.paymentStatus === "verified" && order.status === "pending" ? "paid" : order.status;

    await db.query(
      `UPDATE orders
       SET payment_provider = ?,
           payment_status = ?,
           payment_ai_score = ?,
           payment_ai_result = ?,
           payment_reference = ?,
           payment_paid_to_number = ?,
           payment_paid_to_name = ?,
           payment_paid_amount = ?,
           payment_proof_url = ?,
           payment_notes = ?,
           payment_verified_at = CASE WHEN ? = 'verified' THEN NOW() ELSE NULL END,
           status = ?
       WHERE id = ? AND user_id = ?`,
      [
        paymentProvider || null,
        verification.paymentStatus,
        verification.score,
        verification.result,
        reference,
        paidToNumber || null,
        paidToName || null,
        paidAmount,
        proofUrl || null,
        verification.notes,
        verification.paymentStatus,
        nextOrderStatus,
        orderId,
        session.id,
      ]
    );

    return NextResponse.json({
      ok: true,
      message:
        verification.paymentStatus === "verified"
          ? "Pembayaran berhasil diverifikasi otomatis"
          : verification.paymentStatus === "needs_review"
            ? "Pembayaran diterima dan menunggu review admin"
            : "Pembayaran belum valid, silakan cek data transfer",
      data: {
        paymentStatus: verification.paymentStatus,
        score: verification.score,
        result: verification.result,
      },
    });
  } catch (err) {
    console.error("[api/orders/[id]/payment] POST error", err);
    return NextResponse.json({ ok: false, message: "Server error" }, { status: 500 });
  }
}
