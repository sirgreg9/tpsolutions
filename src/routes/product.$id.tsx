import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { useState } from "react";
import { ShoppingCart, MessageCircle, ShieldCheck, Truck, Headset, Star, Minus, Plus, ChevronRight, Pencil } from "lucide-react";
import { getProduct, related } from "@/lib/products";
import { formatNaira, useCart, waLink } from "@/lib/cart";
import { ProductCard } from "@/components/ProductCard";
import { useAuth } from "@/lib/auth";
import { useNavigate } from "@tanstack/react-router";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { slugify } from "@/lib/products";
import { useQuery } from "@tanstack/react-query";

export const Route = createFileRoute("/product/$id")({
  loader: ({ params }) => {
    const p = getProduct(Number(params.id));
    if (!p) throw notFound();
    return p;
  },
  head: ({ loaderData }) => ({
    meta: loaderData
      ? [
          { title: `${loaderData.title} — EmacJr Electronics` },
          { name: "description", content: loaderData.description.slice(0, 160) },
          { property: "og:title", content: loaderData.title },
          { property: "og:description", content: loaderData.description.slice(0, 160) },
          { property: "og:image", content: loaderData.image },
        ]
      : [],
  }),
  notFoundComponent: () => (
    <div className="mx-auto max-w-xl px-4 py-20 text-center">
      <h1 className="text-2xl font-bold">Product not found</h1>
      <Link to="/shop" className="mt-4 inline-block text-primary underline">Back to shop</Link>
    </div>
  ),
  errorComponent: () => (
    <div className="mx-auto max-w-xl px-4 py-20 text-center">
      <h1 className="text-2xl font-bold">Something went wrong</h1>
    </div>
  ),
  component: ProductPage,
});

function ProductPage() {
  const p = Route.useLoaderData();
  const { add } = useCart();
  const [qty, setQty] = useState(1);
  const rel = related(p, 4);
  const { isStaff } = useAuth();
  const nav = useNavigate();
  const [opening, setOpening] = useState(false);

  const { data: dbProduct } = useQuery({
    queryKey: ["product-db", p.id],
    queryFn: async () => {
      const { data } = await supabase
        .from("products")
        .select("attributes, sale_price, sale_ends_at")
        .eq("legacy_id", p.id)
        .maybeSingle();
      return data;
    },
  });

  const attributes = (dbProduct?.attributes && typeof dbProduct.attributes === "object" && !Array.isArray(dbProduct.attributes))
    ? (dbProduct.attributes as Record<string, string | number>)
    : null;
  const attrEntries = attributes ? Object.entries(attributes).filter(([, v]) => v !== null && v !== "") : [];

  const saleActive =
    !!dbProduct?.sale_price &&
    Number(dbProduct.sale_price) > 0 &&
    Number(dbProduct.sale_price) < p.price &&
    (!dbProduct.sale_ends_at || new Date(dbProduct.sale_ends_at).getTime() > Date.now());
  const displayPrice = saleActive ? Number(dbProduct!.sale_price) : p.price;
  const saleEndsLabel = saleActive && dbProduct?.sale_ends_at
    ? new Date(dbProduct.sale_ends_at).toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" })
    : null;

  async function openInAdmin() {
    setOpening(true);
    try {
      const { data } = await supabase
        .from("products")
        .select("id")
        .eq("legacy_id", p.id)
        .maybeSingle();
      let id = data?.id as string | undefined;
      if (!id) {
        const { data: created, error } = await supabase
          .from("products")
          .insert({
            legacy_id: p.id,
            title: p.title,
            slug: `${slugify(p.title)}-${p.id}`.slice(0, 200),
            description: p.description,
            price: p.price,
            condition: p.condition,
            location: p.location,
            primary_image: p.image,
            status: "active",
            stock: 1,
          })
          .select("id")
          .single();
        if (error) throw error;
        id = created.id;
        toast.success("Product imported to admin — opening editor…");
      }
      nav({ to: "/admin/products/$id" as never, params: { id } as never });
    } catch (e) {
      toast.error((e as Error).message);
    } finally {
      setOpening(false);
    }
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 md:py-10">
      {isStaff && (
        <div className="mb-3 flex justify-end">
          <button
            onClick={openInAdmin}
            disabled={opening}
            className="inline-flex items-center gap-1.5 rounded-full border border-accent/40 bg-accent/10 px-3 py-1.5 text-xs font-bold text-accent-foreground hover:bg-accent/20 disabled:opacity-60"
          >
            <Pencil className="h-3.5 w-3.5" /> {opening ? "Opening…" : "Update product info"}
          </button>
        </div>
      )}
      <nav className="mb-4 flex items-center gap-1 text-xs text-muted-foreground">
        <Link to="/" className="hover:text-primary">Home</Link>
        <ChevronRight className="h-3 w-3" />
        <Link to="/shop" className="hover:text-primary">Shop</Link>
        <ChevronRight className="h-3 w-3" />
        <span className="line-clamp-1 text-foreground">{p.title}</span>
      </nav>

      <div className="grid gap-8 md:grid-cols-2">
        {/* Gallery */}
        <div className="space-y-3">
          <div className="relative aspect-square overflow-hidden rounded-2xl border border-border bg-card shadow-[var(--shadow-card)]">
            <img src={p.image} alt={p.title} className="h-full w-full object-cover" />
            <span className={`absolute left-3 top-3 rounded-full px-3 py-1 text-xs font-bold uppercase ${((p.stock ?? 0) > 0) ? "bg-accent text-accent-foreground" : "bg-destructive text-destructive-foreground"}`}>
              {(p.stock ?? 0) > 0 ? `${p.stock} in stock` : "Out of stock"}
            </span>
          </div>
          <div className="grid grid-cols-4 gap-2">
            {[0, 1, 2, 3].map((i) => (
              <div key={i} className="aspect-square overflow-hidden rounded-lg border border-border bg-card opacity-80">
                <img src={p.image} alt="" className="h-full w-full object-cover" />
              </div>
            ))}
          </div>
        </div>

        {/* Info */}
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">{p.category}</p>
          <h1 className="mt-1 text-2xl font-extrabold leading-tight tracking-tight md:text-3xl">{p.title}</h1>
          <div className="mt-2 flex items-center gap-2 text-sm">
            <div className="flex gap-0.5 text-accent">{Array.from({ length: 5 }).map((_, i) => <Star key={i} className="h-4 w-4 fill-current" />)}</div>
            <span className="text-muted-foreground">(124 reviews)</span>
          </div>

          <div className="mt-5 flex items-baseline gap-3">
            <span className="text-4xl font-black text-primary">{formatNaira(displayPrice)}</span>
            {saleActive ? (
              <>
                <span className="text-sm text-muted-foreground line-through">{formatNaira(p.price)}</span>
                <span className="rounded-full bg-accent/20 px-2 py-0.5 text-xs font-bold text-primary">
                  Save {Math.round(((p.price - displayPrice) / p.price) * 100)}%
                </span>
              </>
            ) : (
              <>
                <span className="text-sm text-muted-foreground line-through">{formatNaira(Math.round(p.price * 1.2))}</span>
                <span className="rounded-full bg-accent/20 px-2 py-0.5 text-xs font-bold text-primary">Save 17%</span>
              </>
            )}
          </div>
          {saleEndsLabel && (
            <p className="mt-1 text-xs font-semibold text-[var(--whatsapp)]">Sale ends {saleEndsLabel}</p>
          )}

          <p className="mt-4 text-sm leading-relaxed text-foreground/80">{p.description}</p>

          {attrEntries.length > 0 && (
            <div className="mt-6 overflow-hidden rounded-2xl border border-border bg-card">
              <h3 className="border-b border-border bg-secondary/40 px-4 py-2 text-sm font-bold uppercase tracking-wider">
                Technical Specifications
              </h3>
              <dl className="divide-y divide-border text-sm">
                {attrEntries.map(([k, v]) => (
                  <div key={k} className="flex justify-between gap-4 px-4 py-2.5">
                    <dt className="font-semibold text-muted-foreground">{k}</dt>
                    <dd className="text-right font-medium text-foreground">{String(v)}</dd>
                  </div>
                ))}
              </dl>
            </div>
          )}

          {/* Qty + actions */}
          <div className="mt-6 flex items-center gap-3">
            <div className="flex items-center rounded-full border border-border bg-card">
              <button onClick={() => setQty((q) => Math.max(1, q - 1))} className="grid h-11 w-11 place-items-center"><Minus className="h-4 w-4" /></button>
              <span className="w-10 text-center font-semibold">{qty}</span>
              <button onClick={() => setQty((q) => q + 1)} className="grid h-11 w-11 place-items-center"><Plus className="h-4 w-4" /></button>
            </div>
            <button
              onClick={() => add({ id: p.id, title: p.title, price: p.price, image: p.image }, qty)}
              className="flex flex-1 items-center justify-center gap-2 rounded-full bg-primary px-5 py-3 text-sm font-bold text-primary-foreground hover:bg-primary/90"
            >
              <ShoppingCart className="h-4 w-4" /> Add to Cart
            </button>
          </div>
          <a
            href={waLink(`Hi EmacJr, I want to order: ${p.title} (${formatNaira(p.price)}) × ${qty}`)}
            target="_blank"
            rel="noreferrer"
            className="mt-3 flex w-full items-center justify-center gap-2 rounded-full bg-[var(--whatsapp)] px-5 py-3 text-sm font-bold text-white shadow-md"
          >
            <MessageCircle className="h-4 w-4" /> Buy via WhatsApp
          </a>

          {/* Trust badges */}
          <div className="mt-6 grid grid-cols-3 gap-2 text-xs">
            <div className="rounded-xl border border-border bg-card p-3 text-center"><Truck className="mx-auto h-5 w-5 text-primary" /><p className="mt-1 font-semibold">24–48h Lagos</p></div>
            <div className="rounded-xl border border-border bg-card p-3 text-center"><ShieldCheck className="mx-auto h-5 w-5 text-primary" /><p className="mt-1 font-semibold">Original part</p></div>
            <div className="rounded-xl border border-border bg-card p-3 text-center"><Headset className="mx-auto h-5 w-5 text-primary" /><p className="mt-1 font-semibold">Tech support</p></div>
          </div>

          {/* Specs */}
          <div className="mt-8 overflow-hidden rounded-2xl border border-border bg-card">
            <h3 className="border-b border-border bg-secondary/40 px-4 py-2 text-sm font-bold uppercase tracking-wider">Details</h3>
            <dl className="divide-y divide-border text-sm">
              {[
                ["Category", p.category],
                ["Condition", p.condition],
                ["Location", p.location],
                ["Delivery", "Lagos 24–48h · Nationwide 2–5 days"],
                ["Warranty", "7 days replacement"],
                ["Payment", "Card · Transfer · WhatsApp"],
              ].map(([k, v]) => (
                <div key={k} className="flex justify-between gap-4 px-4 py-2.5">
                  <dt className="font-semibold text-muted-foreground">{k}</dt>
                  <dd className="text-right text-foreground">{v}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </div>

      {rel.length > 0 && (
        <section className="mt-14">
          <h2 className="mb-5 text-2xl font-extrabold tracking-tight">You may also need</h2>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
            {rel.map((r) => <ProductCard key={r.id} p={r} />)}
          </div>
        </section>
      )}
    </div>
  );
}