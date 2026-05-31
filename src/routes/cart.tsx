import { createFileRoute, Link } from "@tanstack/react-router";
import { Minus, Plus, Trash2, MessageCircle, ShoppingBag } from "lucide-react";
import { formatNaira, useCart, waLink } from "@/lib/cart";

export const Route = createFileRoute("/cart")({
  head: () => ({ meta: [{ title: "Your Cart — EmacJr Electronics" }] }),
  component: CartPage,
});

function CartPage() {
  const { items, setQty, remove, total, clear } = useCart();

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-xl px-4 py-20 text-center">
        <div className="mx-auto grid h-20 w-20 place-items-center rounded-full bg-muted">
          <ShoppingBag className="h-10 w-10 text-muted-foreground" />
        </div>
        <h1 className="mt-5 text-2xl font-extrabold">Your cart is empty</h1>
        <p className="mt-1 text-sm text-muted-foreground">Add components to start your order.</p>
        <Link to="/shop" className="mt-6 inline-block rounded-full bg-primary px-6 py-3 text-sm font-bold text-primary-foreground">Browse Shop</Link>
      </div>
    );
  }

  const waMsg = `Hi EmacJr, I'd like to order:\n\n${items
    .map((i) => `• ${i.title} × ${i.qty} = ${formatNaira(i.qty * i.price)}`)
    .join("\n")}\n\nTotal: ${formatNaira(total)}`;

  return (
    <div className="mx-auto max-w-5xl px-4 py-8">
      <h1 className="text-3xl font-extrabold tracking-tight">Your Cart</h1>
      <p className="text-sm text-muted-foreground">{items.length} item{items.length > 1 ? "s" : ""}</p>

      <div className="mt-6 grid gap-6 md:grid-cols-[1fr_320px]">
        <ul className="space-y-3">
          {items.map((i) => (
            <li key={i.id} className="flex gap-3 rounded-2xl border border-border bg-card p-3 shadow-[var(--shadow-card)]">
              <img src={i.image} alt={i.title} className="h-24 w-24 rounded-lg object-cover" />
              <div className="flex flex-1 flex-col">
                <Link to="/product/$id" params={{ id: String(i.id) }} className="line-clamp-2 text-sm font-semibold hover:text-primary">{i.title}</Link>
                <p className="mt-1 text-base font-extrabold text-primary">{formatNaira(i.price)}</p>
                <div className="mt-auto flex items-center justify-between">
                  <div className="flex items-center rounded-full border border-border">
                    <button onClick={() => setQty(i.id, i.qty - 1)} className="grid h-8 w-8 place-items-center"><Minus className="h-3.5 w-3.5" /></button>
                    <span className="w-8 text-center text-sm font-semibold">{i.qty}</span>
                    <button onClick={() => setQty(i.id, i.qty + 1)} className="grid h-8 w-8 place-items-center"><Plus className="h-3.5 w-3.5" /></button>
                  </div>
                  <button onClick={() => remove(i.id)} className="text-muted-foreground hover:text-destructive"><Trash2 className="h-4 w-4" /></button>
                </div>
              </div>
            </li>
          ))}
        </ul>

        <aside className="h-fit rounded-2xl border border-border bg-card p-5 shadow-[var(--shadow-card)] md:sticky md:top-24">
          <h2 className="text-lg font-bold">Order Summary</h2>
          <dl className="mt-4 space-y-2 text-sm">
            <div className="flex justify-between"><dt>Subtotal</dt><dd className="font-semibold">{formatNaira(total)}</dd></div>
            <div className="flex justify-between"><dt>Delivery</dt><dd className="text-muted-foreground">Calculated on WhatsApp</dd></div>
          </dl>
          <div className="mt-4 flex justify-between border-t border-border pt-4 text-base font-extrabold">
            <span>Total</span><span className="text-primary">{formatNaira(total)}</span>
          </div>
          <a
            href={waLink(waMsg)}
            target="_blank"
            rel="noreferrer"
            className="mt-5 flex w-full items-center justify-center gap-2 rounded-full bg-[var(--whatsapp)] px-5 py-3 text-sm font-bold text-white shadow-md"
          >
            <MessageCircle className="h-4 w-4" /> Checkout via WhatsApp
          </a>
          <button onClick={clear} className="mt-3 w-full text-xs text-muted-foreground hover:text-destructive">Clear cart</button>
        </aside>
      </div>
    </div>
  );
}