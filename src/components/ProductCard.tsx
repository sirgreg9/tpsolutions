import { Link } from "@tanstack/react-router";
import { ShoppingCart, MessageCircle } from "lucide-react";
import type { Product } from "@/lib/products";
import { formatNaira, useCart, waLink } from "@/lib/cart";

export function ProductCard({ p }: { p: Product }) {
  const { add } = useCart();
  return (
    <div className="group flex flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-[var(--shadow-card)] transition-all hover:-translate-y-1 hover:shadow-[var(--shadow-elevated)]">
      <Link to="/product/$id" params={{ id: String(p.id) }} className="relative block aspect-square overflow-hidden bg-muted">
        {p.image ? (
          <img
            src={p.image}
            alt={p.title}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
          />
        ) : (
          <div className="grid h-full w-full place-items-center text-muted-foreground">No image</div>
        )}
        {(() => {
          const s = p.stock ?? 0;
          return s > 0 ? (
            <span className="absolute left-2 top-2 rounded-full bg-accent/95 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-accent-foreground">
              {s} in stock
            </span>
          ) : (
            <span className="absolute left-2 top-2 rounded-full bg-destructive/95 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-destructive-foreground">
              Out of stock
            </span>
          );
        })()}
      </Link>
      <div className="flex flex-1 flex-col gap-2 p-3">
        <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">{p.category}</p>
        <Link
          to="/product/$id"
          params={{ id: String(p.id) }}
          className="line-clamp-2 text-sm font-semibold text-foreground hover:text-primary"
        >
          {p.title}
        </Link>
        <p className="mt-auto text-lg font-extrabold text-primary">{formatNaira(p.price)}</p>
        <div className="grid grid-cols-2 gap-1.5">
          <button
            onClick={() => add({ id: p.id, title: p.title, price: p.price, image: p.image })}
            className="flex items-center justify-center gap-1 rounded-lg bg-primary px-2 py-2 text-xs font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
          >
            <ShoppingCart className="h-3.5 w-3.5" /> Add
          </button>
          <a
            href={waLink(`Hi EmacJr, I want to order: ${p.title} (${formatNaira(p.price)})`)}
            target="_blank"
            rel="noreferrer"
            className="flex items-center justify-center gap-1 rounded-lg bg-[var(--whatsapp)] px-2 py-2 text-xs font-semibold text-white"
          >
            <MessageCircle className="h-3.5 w-3.5" /> WhatsApp
          </a>
        </div>
      </div>
    </div>
  );
}