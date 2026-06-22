import { createContext, useContext, useEffect, useState, type ReactNode } from "react";

export type CartItem = { id: number; title: string; price: number; image: string; qty: number };

type CartCtx = {
  items: CartItem[];
  add: (i: Omit<CartItem, "qty">, qty?: number) => void;
  remove: (id: number) => void;
  setQty: (id: number, qty: number) => void;
  clear: () => void;
  count: number;
  total: number;
};

const Ctx = createContext<CartCtx | null>(null);
const KEY = "emacjr_cart_v1";

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  useEffect(() => {
    try {
      const raw = typeof window !== "undefined" ? localStorage.getItem(KEY) : null;
      if (raw) setItems(JSON.parse(raw));
    } catch {}
  }, []);
  useEffect(() => {
    if (typeof window !== "undefined") localStorage.setItem(KEY, JSON.stringify(items));
  }, [items]);

  const add: CartCtx["add"] = (i, qty = 1) =>
    setItems((p) => {
      const f = p.find((x) => x.id === i.id);
      if (f) return p.map((x) => (x.id === i.id ? { ...x, qty: x.qty + qty } : x));
      return [...p, { ...i, qty }];
    });
  const remove: CartCtx["remove"] = (id) => setItems((p) => p.filter((x) => x.id !== id));
  const setQty: CartCtx["setQty"] = (id, qty) =>
    setItems((p) => (qty <= 0 ? p.filter((x) => x.id !== id) : p.map((x) => (x.id === id ? { ...x, qty } : x))));
  const clear = () => setItems([]);
  const count = items.reduce((a, b) => a + b.qty, 0);
  const total = items.reduce((a, b) => a + b.qty * b.price, 0);

  return <Ctx.Provider value={{ items, add, remove, setQty, clear, count, total }}>{children}</Ctx.Provider>;
}

export function useCart() {
  const c = useContext(Ctx);
  if (!c) throw new Error("CartProvider missing");
  return c;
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