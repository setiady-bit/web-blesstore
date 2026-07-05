import { RowDataPacket } from "mysql2";
import { NextResponse } from "next/server";
import { getDb } from "../../../../lib/db";
import { ensureCommerceTables } from "../../../../lib/commerce";
import { ensureStockTables } from "../../../../lib/stock";

type SummaryRow = RowDataPacket & {
  order_count: number;
  completed_count: number;
  cancelled_count: number;
  paid_count: number;
  revenue: number | null;
  avg_order_value: number | null;
};

type StatusRow = RowDataPacket & {
  status: string;
  total: number;
};

type PaymentRow = RowDataPacket & {
  payment_status: string;
  total: number;
};

type DailyRow = RowDataPacket & {
  day: string;
  order_count: number;
  revenue: number | null;
};

type ProductRow = RowDataPacket & {
  product_id: number;
  name: string;
  qty_sold: number;
  revenue: number | null;
};

type LowStockRow = RowDataPacket & {
  product_id: number;
  product_name: string;
  category: string;
  variant_label: string;
  stock: number;
  low_stock_threshold: number;
};

const allowedRanges = new Set([7, 30, 90, 365]);

export async function GET(req: Request) {
  try {
    const url = new URL(req.url);
    const requestedRange = Number(url.searchParams.get("range") || 30);
    const rangeDays = allowedRanges.has(requestedRange) ? requestedRange : 30;

    const db = getDb();
    await ensureCommerceTables(db);
    await ensureStockTables(db);

    const rangeSql = "created_at >= DATE_SUB(NOW(), INTERVAL ? DAY)";

    const [summaryRows] = await db.query<SummaryRow[]>(
      `SELECT
          COUNT(*) AS order_count,
          SUM(CASE WHEN status = 'completed' THEN 1 ELSE 0 END) AS completed_count,
          SUM(CASE WHEN status = 'cancelled' THEN 1 ELSE 0 END) AS cancelled_count,
          SUM(CASE WHEN payment_status IN ('verified','cod') THEN 1 ELSE 0 END) AS paid_count,
          SUM(CASE WHEN status <> 'cancelled' THEN total ELSE 0 END) AS revenue,
          AVG(CASE WHEN status <> 'cancelled' THEN total ELSE NULL END) AS avg_order_value
       FROM orders
       WHERE ${rangeSql}`,
      [rangeDays]
    );

    const [statusRows] = await db.query<StatusRow[]>(
      `SELECT status, COUNT(*) AS total
       FROM orders
       WHERE ${rangeSql}
       GROUP BY status
       ORDER BY total DESC`,
      [rangeDays]
    );

    const [paymentRows] = await db.query<PaymentRow[]>(
      `SELECT payment_status, COUNT(*) AS total
       FROM orders
       WHERE ${rangeSql}
       GROUP BY payment_status
       ORDER BY total DESC`,
      [rangeDays]
    );

    const [dailyRows] = await db.query<DailyRow[]>(
      `SELECT
          DATE(created_at) AS day,
          COUNT(*) AS order_count,
          SUM(CASE WHEN status <> 'cancelled' THEN total ELSE 0 END) AS revenue
       FROM orders
       WHERE ${rangeSql}
       GROUP BY DATE(created_at)
       ORDER BY day ASC`,
      [rangeDays]
    );

    const [productRows] = await db.query<ProductRow[]>(
      `SELECT
          oi.product_id,
          oi.name,
          SUM(oi.qty) AS qty_sold,
          SUM(oi.price * oi.qty) AS revenue
       FROM order_items oi
       INNER JOIN orders o ON o.id = oi.order_id
       WHERE o.created_at >= DATE_SUB(NOW(), INTERVAL ? DAY)
         AND o.status <> 'cancelled'
       GROUP BY oi.product_id, oi.name
       ORDER BY qty_sold DESC, revenue DESC
       LIMIT 8`,
      [rangeDays]
    );

    const [lowStockRows] = await db.query<LowStockRow[]>(
      `SELECT
          sv.product_id,
          p.name AS product_name,
          p.category,
          CONCAT(
            CASE WHEN sv.size <> '' THEN sv.size ELSE 'No size' END,
            ' / ',
            CASE WHEN sv.color <> '' THEN sv.color ELSE 'No color' END
          ) AS variant_label,
          sv.stock,
          sv.low_stock_threshold
       FROM stock_variants sv
       INNER JOIN products p ON p.id = sv.product_id
       WHERE sv.stock <= sv.low_stock_threshold
       ORDER BY sv.stock ASC, p.name ASC
       LIMIT 10`
    );

    const summary = summaryRows?.[0];

    return NextResponse.json({
      ok: true,
      data: {
        rangeDays,
        summary: {
          orderCount: Number(summary?.order_count || 0),
          completedCount: Number(summary?.completed_count || 0),
          cancelledCount: Number(summary?.cancelled_count || 0),
          paidCount: Number(summary?.paid_count || 0),
          revenue: Number(summary?.revenue || 0),
          avgOrderValue: Number(summary?.avg_order_value || 0),
        },
        orderStatus: (statusRows || []).map((row) => ({
          status: row.status || "unknown",
          total: Number(row.total || 0),
        })),
        paymentStatus: (paymentRows || []).map((row) => ({
          status: row.payment_status || "unknown",
          total: Number(row.total || 0),
        })),
        dailySales: (dailyRows || []).map((row) => ({
          date: row.day,
          orderCount: Number(row.order_count || 0),
          revenue: Number(row.revenue || 0),
        })),
        topProducts: (productRows || []).map((row) => ({
          productId: row.product_id,
          name: row.name,
          qtySold: Number(row.qty_sold || 0),
          revenue: Number(row.revenue || 0),
        })),
        lowStock: (lowStockRows || []).map((row) => ({
          productId: row.product_id,
          productName: row.product_name,
          category: row.category,
          variantLabel: row.variant_label,
          stock: Number(row.stock || 0),
          threshold: Number(row.low_stock_threshold || 0),
        })),
      },
    });
  } catch (err) {
    console.error("[api/admin/reports] GET error", err);
    return NextResponse.json({ ok: false, message: "Server error" }, { status: 500 });
  }
}
