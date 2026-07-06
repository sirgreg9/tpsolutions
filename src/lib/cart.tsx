import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { supabase } from "@/integrations/supabase/client";

export type CartItem = { id: number; title: string; price: number; image: string; qty: number };

export type AppliedCoupon = {
  code: string;
  discount_type: "percentage" | "fixed";
  discount_value: number;
  coupon_id: string;
};

type CartCtx = {
  items: CartItem[];
  add: (i: Omit<CartItem, "qty">, qty?: number) => void;
  remove: (id: number) => void;
  setQty: (id: number, qty: number) => void;
  clear: () => void;
  count: number;
  total: number;
  coupon: AppliedCoupon | null;
  couponError: string | null;
  couponLoading: boolean;
  applyCoupon: (rawCode: string) => Promise<boolean>;
  removeCoupon: () => void;
  discountAmount: number;
  finalTotal: number;
};

const Ctx = createContext<CartCtx | null>(null);
const KEY = "emacjr_cart_v1";
const COUPON_KEY = "emacjr_coupon_v1";

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [coupon, setCoupon] = useState<AppliedCoupon | null>(null);
  const [couponError, setCouponError] = useState<string | null>(null);
  const [couponLoading, setCouponLoading] = useState(false);
  useEffect(() => {
    try {
      const raw = typeof window !== "undefined" ? localStorage.getItem(KEY) : null;
      if (raw) setItems(JSON.parse(raw));
      const c = typeof window !== "undefined" ? localStorage.getItem(COUPON_KEY) : null;
      if (c) setCoupon(JSON.parse(c));
    } catch {}
  }, []);
  useEffect(() => {
    if (typeof window !== "undefined") localStorage.setItem(KEY, JSON.stringify(items));
  }, [items]);
  useEffect(() => {
    if (typeof window === "undefined") return;
    if (coupon) localStorage.setItem(COUPON_KEY, JSON.stringify(coupon));
    else localStorage.removeItem(COUPON_KEY);
  }, [coupon]);

  const add: CartCtx["add"] = (i, qty = 1) =>
    setItems((p) => {
      const f = p.find((x) => x.id === i.id);
      if (f) return p.map((x) => (x.id === i.id ? { ...x, qty: x.qty + qty } : x));
      return [...p, { ...i, qty }];
    });
  const remove: CartCtx["remove"] = (id) => setItems((p) => p.filter((x) => x.id !== id));
  const setQty: CartCtx["setQty"] = (id, qty) =>
    setItems((p) => (qty <= 0 ? p.filter((x) => x.id !== id) : p.map((x) => (x.id === id ? { ...x, qty } : x))));
  const clear = () => {
    setItems([]);
    setCoupon(null);
    setCouponError(null);
  };
  const count = items.reduce((a, b) => a + b.qty, 0);
  const total = items.reduce((a, b) => a + b.qty * b.price, 0);

  const discountAmount = coupon
    ? coupon.discount_type === "percentage"
      ? Math.round((total * Number(coupon.discount_value)) / 100)
      : Math.min(Number(coupon.discount_value), total)
    : 0;
  const finalTotal = Math.max(0, total - discountAmount);

  const applyCoupon: CartCtx["applyCoupon"] = async (rawCode) => {
    const code = rawCode.trim().toUpperCase();
    if (!code) {
      setCouponError("Enter a coupon code.");
      return false;
    }
    setCouponLoading(true);
    setCouponError(null);
    try {
      const { data, error } = await supabase
        .from("coupons")
        .select("id, code, discount_type, discount_value, min_order_value, max_uses, uses_count, active, starts_at, ends_at")
        .ilike("code", code)
        .maybeSingle();
      if (error || !data) {
        setCouponError("Invalid coupon code.");
        return false;
      }
      if (!data.active) {
        setCouponError("This coupon is no longer active.");
        return false;
      }
      const now = Date.now();
      if (data.starts_at && new Date(data.starts_at).getTime() > now) {
        setCouponError("This coupon isn't valid yet.");
        return false;
      }
      if (data.ends_at && new Date(data.ends_at).getTime() < now) {
        setCouponError("This coupon has expired.");
        return false;
      }
      if (data.max_uses != null && (data.uses_count ?? 0) >= data.max_uses) {
        setCouponError("This coupon has reached its usage limit.");
        return false;
      }
      const minOrder = Number(data.min_order_value ?? 0);
      if (total < minOrder) {
        setCouponError(`This coupon requires a minimum order of ₦${minOrder.toLocaleString("en-NG")}.`);
        return false;
      }
      setCoupon({
        code: data.code,
        discount_type: data.discount_type as "percentage" | "fixed",
        discount_value: Number(data.discount_value),
        coupon_id: data.id,
      });
      setCouponError(null);
      return true;
    } catch {
      setCouponError("Could not validate coupon. Try again.");
      return false;
    } finally {
      setCouponLoading(false);
    }
  };

  const removeCoupon = () => {
    setCoupon(null);
    setCouponError(null);
  };

  return (
    <Ctx.Provider
      value={{
        items, add, remove, setQty, clear, count, total,
        coupon, couponError, couponLoading, applyCoupon, removeCoupon,
        discountAmount, finalTotal,
      }}
    >
      {children}
    </Ctx.Provider>
  );
}

export function useCart() {
  const c = useContext(Ctx);
  if (!c) throw new Error("CartProvider missing");
  return c;
}

export async function incrementCouponUse(couponId: string) {
  try {
    await supabase.rpc("increment_coupon_use", { _coupon_id: couponId });
  } catch (e) {
    console.error("incrementCouponUse failed", e);
  }
}

export const WHATSAPP_NUMBER = "2349134289941";
export const STORE_PHONE = "09034289941";
export const STORE_EMAIL = "techpriority.com.ng@gmail.com";
export const STORE_ADDRESS = "131 Agege Motor Road, Idi-Oro Mushin, Lagos, NG";
export const STORE_HOURS = "Mon–Sat · 10am – 6pm";

export function formatNaira(n: number) {
  return "₦" + n.toLocaleString("en-NG");
}

export function waLink(message: string) {
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
}