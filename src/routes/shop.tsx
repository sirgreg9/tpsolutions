import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { Filter, X, SlidersHorizontal } from "lucide-react";
import { ProductCard } from "@/components/ProductCard";
import { categories, products, slugify } from "@/lib/products";
import { formatNaira } from "@/lib/cart";

type Search = { q?: string; cat?: string; sort?: string; min?: number; max?: number };

export const Route = createFileRoute("/shop")({
  validateSearch: (s: Record<string, unknown>): Search => ({
    q: typeof s.q === "string" ? s.q : "",
    cat: typeof s.cat === "string" ? s.cat : "",
    sort: typeof s.sort === "string" ? s.sort : "popular",
    min: typeof s.min === "number" ? s.min : undefined,
    max: typeof s.max === "number" ? s.max : undefined,
  }),
  head: () => ({
    meta: [
      { title: "Shop All Components — EmacJr Electronics Nigeria" },
      { name: "description", content: "Browse 250+ electronic components: Arduino, sensors, lithium batteries, BMS, modules, repair tools. Filter by category & price." },
    ],
  }),
  component: Shop,
});

function Shop() {
  const { q = "", cat = "", sort = "popular" } = Route.useSearch();
  const navigate = useNavigate({ from: "/shop" });
  const [drawer, setDrawer] = useState(false);

  const filtered = useMemo(() => {
    let arr = products.filter((p) => {
      if (cat && slugify(p.category) !== cat) return false;
      if (q) {
        const t = q.toLowerCase();
        if (!p.title.toLowerCase().includes(t) && !p.description.toLowerCase().includes(t) && !p.category.toLowerCase().includes(t)) return false;
      }
      return true;
    });
    if (sort === "price-asc") arr = [...arr].sort((a, b) => a.price - b.price);
    if (sort === "price-desc") arr = [...arr].sort((a, b) => b.price - a.price);
    return arr;
  }, [q, cat, sort]);

  const activeCat = categories.find((c) => c.slug === cat);

  const Sidebar = (
    <aside className="space-y-6">
      <div>
        <h3 className="mb-3 text-xs font-bold uppercase tracking-wider text-muted-foreground">Categories</h3>
        <ul className="space-y-1">
          <li>
            <button
              onClick={() => { navigate({ search: (p: Search) => ({ ...p, cat: "" }) }); setDrawer(false); }}
              className={`flex w-full items-center justify-between rounded-lg px-3 py-2 text-sm transition-colors ${!cat ? "bg-primary text-primary-foreground" : "hover:bg-muted"}`}
            >
              <span>All Products</span><span className="text-xs opacity-70">{products.length}</span>
            </button>
          </li>
          {categories.map((c) => (
            <li key={c.slug}>
              <button
                onClick={() => { navigate({ search: (p: Search) => ({ ...p, cat: c.slug }) }); setDrawer(false); }}
                className={`flex w-full items-center justify-between gap-2 rounded-lg px-3 py-2 text-left text-sm transition-colors ${cat === c.slug ? "bg-primary text-primary-foreground" : "hover:bg-muted"}`}
              >
                <span className="line-clamp-1">{titleCase(c.name)}</span>
                <span className="text-xs opacity-70">{c.count}</span>
              </button>
            </li>
          ))}
        </ul>
      </div>
    </aside>
  );

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <nav className="mb-2 text-xs text-muted-foreground">
        <Link to="/" className="hover:text-primary">Home</Link> / <span className="text-foreground">Shop</span>
        {activeCat && <> / <span className="text-foreground">{titleCase(activeCat.name)}</span></>}
      </nav>
      <h1 className="text-3xl font-extrabold tracking-tight md:text-4xl">
        {activeCat ? titleCase(activeCat.name) : q ? `Results for "${q}"` : "All Products"}
      </h1>
      <p className="mt-1 text-sm text-muted-foreground">{filtered.length} products available · Lagos, Nigeria</p>

      <div className="mt-6 grid gap-6 md:grid-cols-[240px_1fr]">
        <div className="hidden md:block">{Sidebar}</div>

        <div>
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <button
              onClick={() => setDrawer(true)}
              className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-4 py-2 text-sm font-semibold md:hidden"
            >
              <SlidersHorizontal className="h-4 w-4" /> Filters
            </button>
            <select
              value={sort}
              onChange={(e) => navigate({ search: (p: Search) => ({ ...p, sort: e.target.value }) })}
              className="rounded-full border border-border bg-card px-4 py-2 text-sm font-semibold"
            >
              <option value="popular">Most Popular</option>
              <option value="price-asc">Price: Low → High</option>
              <option value="price-desc">Price: High → Low</option>
            </select>
          </div>

          {filtered.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-border bg-card p-10 text-center">
              <Filter className="mx-auto h-8 w-8 text-muted-foreground" />
              <p className="mt-3 font-semibold">No products match your search.</p>
              <p className="text-sm text-muted-foreground">Try a different keyword or message us on WhatsApp.</p>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
              {filtered.map((p) => <ProductCard key={p.id} p={p} />)}
            </div>
          )}
        </div>
      </div>

      {drawer && (
        <div className="fixed inset-0 z-50 flex md:hidden">
          <div className="flex-1 bg-black/60" onClick={() => setDrawer(false)} />
          <div className="w-80 max-w-[85vw] overflow-y-auto bg-background p-5">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-lg font-bold">Filters</h2>
              <button onClick={() => setDrawer(false)} className="grid h-8 w-8 place-items-center rounded-full bg-muted">
                <X className="h-4 w-4" />
              </button>
            </div>
            {Sidebar}
          </div>
        </div>
      )}
    </div>
  );
}

function titleCase(s: string) {
  return s.toLowerCase().replace(/\b\w/g, (c) => c.toUpperCase()).replace(/\(([^)]+)\)/g, (_, x) => `(${x.toUpperCase()})`);
}
// Keep formatNaira import used (avoid tree-shake oddities)
void formatNaira;