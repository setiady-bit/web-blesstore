export type CartItem = {
  productId: number;
  name: string;
  price: number;
  qty: number;
  image?: string;
  size?: string;
  color?: string;
};

type ApiResponse<T> = {
  ok: boolean;
  message?: string;
  data: T;
};

const dispatchCartChange = () => {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new Event("cartchange"));
};

const parseErrorMessage = async (res: Response, fallback: string) => {
  try {
    const data = (await res.json()) as { message?: string };
    if (res.status === 401) return "Silakan login dulu";
    return data.message || fallback;
  } catch {
    return res.status === 401 ? "Silakan login dulu" : fallback;
  }
};

export const readCart = async (): Promise<CartItem[]> => {
  const res = await fetch("/api/cart", { cache: "no-store" });
  if (res.status === 401) return [];
  const data = (await res.json()) as ApiResponse<CartItem[]>;
  return data.ok ? data.data || [] : [];
};

export const addToCart = async (item: CartItem) => {
  const res = await fetch("/api/cart", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ item }),
  });
  if (!res.ok) throw new Error(await parseErrorMessage(res, "Gagal menambah keranjang"));
  const data = (await res.json()) as { ok: boolean; message?: string };
  if (!data.ok) throw new Error(data.message || "Gagal menambah keranjang");
  dispatchCartChange();
};

export const updateCartQty = async (
  productId: number,
  qty: number,
  size?: string,
  color?: string
) => {
  const res = await fetch("/api/cart", {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ productId, qty, size: size || "", color: color || "" }),
  });
  if (!res.ok) throw new Error(await parseErrorMessage(res, "Gagal update keranjang"));
  const data = (await res.json()) as { ok: boolean; message?: string };
  if (!data.ok) throw new Error(data.message || "Gagal update keranjang");
  dispatchCartChange();
};

export const removeCartItem = async (productId: number, size?: string, color?: string) => {
  const res = await fetch("/api/cart", {
    method: "DELETE",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ productId, size: size || "", color: color || "" }),
  });
  if (!res.ok) throw new Error(await parseErrorMessage(res, "Gagal menghapus item"));
  const data = (await res.json()) as { ok: boolean; message?: string };
  if (!data.ok) throw new Error(data.message || "Gagal menghapus item");
  dispatchCartChange();
};

export const clearCart = async () => {
  const res = await fetch("/api/cart", {
    method: "DELETE",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ clearAll: true }),
  });
  if (!res.ok) throw new Error(await parseErrorMessage(res, "Gagal mengosongkan keranjang"));
  const data = (await res.json()) as { ok: boolean; message?: string };
  if (!data.ok) throw new Error(data.message || "Gagal mengosongkan keranjang");
  dispatchCartChange();
};

export const cartCount = async () => {
  const items = await readCart();
  return items.reduce((acc, item) => acc + (item.qty || 0), 0);
};
