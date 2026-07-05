import { NextResponse } from "next/server";
import { RowDataPacket } from "mysql2";
import { getDb } from "../../../lib/db";
import { ensureCommerceTables } from "../../../lib/commerce";
import { getSessionUserFromRequest } from "../../../lib/user-session";
import { ensureStockTables } from "../../../lib/stock";

type CartItemBody = {
  item: {
    productId: number;
    name: string;
    price: number;
    qty: number;
    image?: string;
    size?: string;
    color?: string;
  };
};

type CartUpdateBody = {
  productId: number;
  size?: string;
  color?: string;
  qty: number;
};

type CartDeleteBody = {
  productId?: number;
  size?: string;
  color?: string;
  clearAll?: boolean;
};

const getAvailableStock = async (
  db: ReturnType<typeof getDb>,
  productId: number,
  size?: string
) => {
  const normalizedSize = (size || "").trim();

  const hasSize = normalizedSize.length > 0;

  let where = "product_id = ?";
  const params: Array<number | string> = [productId];

  // Rule bisnis: batas stok utama berdasarkan ukuran (size),
  // jadi warna tidak mengurangi kuota size secara terpisah.
  if (hasSize) {
    where += " AND size = ?";
    params.push(normalizedSize);
  }

  const [variantRows] = await db.query<RowDataPacket[]>(
    `SELECT stock FROM stock_variants WHERE ${where}`,
    params
  );

  if (Array.isArray(variantRows) && variantRows.length > 0) {
    return variantRows.reduce((sum, row) => sum + Math.max(0, Number(row.stock || 0)), 0);
  }

  const [productRows] = await db.query<RowDataPacket[]>(
    "SELECT stock FROM products WHERE id = ? LIMIT 1",
    [productId]
  );
  if (!Array.isArray(productRows) || productRows.length === 0) return 0;
  return Math.max(0, Number(productRows[0].stock || 0));
};

const getReservedQtyForSize = async (
  db: ReturnType<typeof getDb>,
  userId: number,
  productId: number,
  size?: string
) => {
  const normalizedSize = (size || "").trim();
  const hasSize = normalizedSize.length > 0;

  let where = "user_id = ? AND product_id = ?";
  const params: Array<number | string> = [userId, productId];

  if (hasSize) {
    where += " AND size = ?";
    params.push(normalizedSize);
  }

  const [rows] = await db.query<RowDataPacket[]>(
    `SELECT COALESCE(SUM(qty), 0) AS total_qty FROM cart_items WHERE ${where}`,
    params
  );

  if (!Array.isArray(rows) || rows.length === 0) return 0;
  return Math.max(0, Number(rows[0].total_qty || 0));
};

export async function GET(req: Request) {
  try {
    const session = getSessionUserFromRequest(req);
    if (!session) {
      return NextResponse.json({ ok: false, message: "Unauthorized" }, { status: 401 });
    }

    const userId = session.id;
    const db = getDb();
    await ensureCommerceTables(db);
    const [rows] = await db.query(
      `SELECT product_id, name, price, qty, image, size, color
       FROM cart_items
       WHERE user_id = ?
       ORDER BY id DESC`,
      [userId]
    );

    const data = Array.isArray(rows)
      ? rows.map((row) => {
          const item = row as {
            product_id: number;
            name: string;
            price: number;
            qty: number;
            image?: string;
            size?: string;
            color?: string;
          };
          return {
            productId: item.product_id,
            name: item.name,
            price: item.price,
            qty: item.qty,
            image: item.image || "",
            size: item.size || "",
            color: item.color || "",
          };
        })
      : [];

    return NextResponse.json({ ok: true, data });
  } catch (err) {
    console.error("[api/cart] GET error", err);
    return NextResponse.json({ ok: false, message: "Server error" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const session = getSessionUserFromRequest(req);
    if (!session) {
      return NextResponse.json({ ok: false, message: "Unauthorized" }, { status: 401 });
    }
    const body = (await req.json()) as CartItemBody;
    if (!body?.item?.productId) {
      return NextResponse.json({ ok: false, message: "Data tidak lengkap" }, { status: 400 });
    }

    const userId = session.id;
    const db = getDb();
    await ensureCommerceTables(db);
    await ensureStockTables(db);

    const requestQty = Math.max(1, body.item.qty || 1);
    const normalizedSize = body.item.size || "";
    const normalizedColor = body.item.color || "";
    const availableStock = await getAvailableStock(db, body.item.productId, normalizedSize);
    const reservedQtyForSize = await getReservedQtyForSize(
      db,
      userId,
      body.item.productId,
      normalizedSize
    );

    if (reservedQtyForSize + requestQty > availableStock) {
      return NextResponse.json(
        {
          ok: false,
          message: `Stok ukuran ${normalizedSize || "-"} tidak cukup. Tersedia ${availableStock}, sudah di keranjang ${reservedQtyForSize}.`,
        },
        { status: 409 }
      );
    }

    await db.query(
      `INSERT INTO cart_items (user_id, product_id, name, price, image, size, color, qty)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE
         name = VALUES(name),
         price = VALUES(price),
         image = VALUES(image),
         qty = qty + VALUES(qty)`,
      [
        userId,
        body.item.productId,
        body.item.name,
        body.item.price || 0,
        body.item.image || "",
        normalizedSize,
        normalizedColor,
        requestQty,
      ]
    );

    return NextResponse.json({ ok: true, message: "Keranjang diperbarui" });
  } catch (err) {
    console.error("[api/cart] POST error", err);
    return NextResponse.json({ ok: false, message: "Server error" }, { status: 500 });
  }
}

export async function PATCH(req: Request) {
  try {
    const session = getSessionUserFromRequest(req);
    if (!session) {
      return NextResponse.json({ ok: false, message: "Unauthorized" }, { status: 401 });
    }
    const body = (await req.json()) as CartUpdateBody;
    if (!body?.productId) {
      return NextResponse.json({ ok: false, message: "Data tidak lengkap" }, { status: 400 });
    }

    const userId = session.id;
    const db = getDb();
    await ensureCommerceTables(db);
    await ensureStockTables(db);

    const normalizedSize = body.size || "";
    const normalizedColor = body.color || "";
    const nextQty = Math.max(1, body.qty);
    const availableStock = await getAvailableStock(db, body.productId, normalizedSize);

    const [currentRows] = await db.query<RowDataPacket[]>(
      `SELECT qty
       FROM cart_items
       WHERE user_id = ? AND product_id = ? AND size = ? AND color = ?
       LIMIT 1`,
      [userId, body.productId, normalizedSize, normalizedColor]
    );
    const currentQty =
      Array.isArray(currentRows) && currentRows.length > 0
        ? Math.max(0, Number(currentRows[0].qty || 0))
        : 0;
    const reservedQtyForSize = await getReservedQtyForSize(db, userId, body.productId, normalizedSize);
    const projectedQtyForSize = Math.max(0, reservedQtyForSize - currentQty) + nextQty;

    if (projectedQtyForSize > availableStock) {
      return NextResponse.json(
        {
          ok: false,
          message: `Stok ukuran ${normalizedSize || "-"} tidak cukup. Tersedia ${availableStock}, sudah di keranjang ${Math.max(
            0,
            reservedQtyForSize - currentQty
          )}.`,
        },
        { status: 409 }
      );
    }

    if (body.qty <= 0) {
      await db.query(
        `DELETE FROM cart_items
         WHERE user_id = ? AND product_id = ? AND size = ? AND color = ?`,
        [userId, body.productId, normalizedSize, normalizedColor]
      );
      return NextResponse.json({ ok: true, message: "Item dihapus" });
    }

    await db.query(
      `UPDATE cart_items
       SET qty = ?
       WHERE user_id = ? AND product_id = ? AND size = ? AND color = ?`,
      [nextQty, userId, body.productId, normalizedSize, normalizedColor]
    );

    return NextResponse.json({ ok: true, message: "Jumlah diperbarui" });
  } catch (err) {
    console.error("[api/cart] PATCH error", err);
    return NextResponse.json({ ok: false, message: "Server error" }, { status: 500 });
  }
}

export async function DELETE(req: Request) {
  try {
    const session = getSessionUserFromRequest(req);
    if (!session) {
      return NextResponse.json({ ok: false, message: "Unauthorized" }, { status: 401 });
    }
    const body = (await req.json()) as CartDeleteBody;
    const userId = session.id;

    const db = getDb();
    await ensureCommerceTables(db);

    if (body.clearAll) {
      await db.query("DELETE FROM cart_items WHERE user_id = ?", [userId]);
      return NextResponse.json({ ok: true, message: "Keranjang dikosongkan" });
    }

    if (!body.productId) {
      return NextResponse.json({ ok: false, message: "Produk tidak valid" }, { status: 400 });
    }

    await db.query(
      `DELETE FROM cart_items
       WHERE user_id = ? AND product_id = ? AND size = ? AND color = ?`,
      [userId, body.productId, body.size || "", body.color || ""]
    );

    return NextResponse.json({ ok: true, message: "Item dihapus" });
  } catch (err) {
    console.error("[api/cart] DELETE error", err);
    return NextResponse.json({ ok: false, message: "Server error" }, { status: 500 });
  }
}
