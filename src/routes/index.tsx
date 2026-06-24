import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { ArrowRight, Cpu, BatteryFull, Radio, Wrench, Zap, ShieldCheck, Truck, Headset, MessageCircle, Star, Package, Search } from "lucide-react";
import { ProductCard } from "@/components/ProductCard";
import { bestSellers, categories, slugify } from "@/lib/products";
import { waLink } from "@/lib/cart";
import { useSettings } from "@/lib/settings";
import { products as allProducts } from "@/lib/products";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "EmacJr Electronics — Components, Batteries & DIY Tools in Nigeria" },
      { name: "description", content: "Shop original electronic components, lithium batteries, BMS boards, sensors, Arduino & repair tools. Fast Lagos delivery, nationwide shipping, WhatsApp ordering." },
      { property: "og:title", content: "EmacJr Electronics — Made Easy in Nigeria" },
      { property: "og:description", content: "Original components, batteries, BMS, sensors & tools. Fast Lagos delivery." },
    ],
  }),
  component: Index,
});

const CATEGORY_ICONS: Record<string, typeof Cpu> = {
  "CIRCUIT BOARDS (PCB, ARDIUNO, AMPLIFIER)": Cpu,
  "LITHIUM BATTERIES & ACCESSORIES": BatteryFull,
  "BATTERIES": BatteryFull,
  "SENSOR & WIRELESS SIGNALS": Radio,
  "DIY REPAIR TOOLS": Wrench,
  "PROTECTION BOARDS (BMS,BALANCER)": ShieldCheck,
  "CHARGING MODULES": Zap,
  "INVERTERS": Zap,
};

function Index() {
  const { branding, homepage } = useSettings();
  const navigate = useNavigate();
  const [q, setQ] = useState("");
  const [focused, setFocused] = useState(false);
  const samples = ["3s BMS", "18650 cells", "bulk convert", "Arduino Uno", "solar charge controller", "soldering iron"];
  const submitSearch = (term: string) => {
    const value = term.trim();
    if (!value) return;
    navigate({ to: "/shop", search: { q: value, cat: "" } as never });
  };
  const featured = homepage.bestseller_ids
    .map((id) => allProducts.find((p) => p.id === id))
    .filter(Boolean) as ReturnType<typeof bestSellers>;
  const sellers = featured.length > 0 ? featured.slice(0, 8) : bestSellers(8);
  const topCats = categories.slice(0, 8);
  const heroImages = homepage.hero_images.length > 0
    ? homepage.hero_images.slice(0, 5)
    : sellers.slice(0, 5).map((p) => p.image);
  const customCollections = homepage.collections;

  return (
    <div>
      {/* HERO */}
      <section
        className="relative overflow-hidden text-primary-foreground"
        style={{ background: "var(--gradient-hero)" }}
      >
        <div className="absolute inset-0 opacity-20" style={{
          backgroundImage: "radial-gradient(circle at 20% 20%, oklch(0.86 0.22 135 / 0.4) 0, transparent 40%), radial-gradient(circle at 80% 70%, oklch(0.82 0.18 75 / 0.3) 0, transparent 40%)"
        }} />
        <div className="absolute inset-0 opacity-10" style={{
          backgroundImage: "linear-gradient(oklch(1 0 0 / 0.15) 1px, transparent 1px), linear-gradient(90deg, oklch(1 0 0 / 0.15) 1px, transparent 1px)",
          backgroundSize: "32px 32px"
        }} />
        <div className="relative mx-auto grid max-w-7xl gap-10 px-4 py-14 md:grid-cols-2 md:py-20">
          <div className="flex flex-col justify-center">
            <span className="mb-4 inline-flex w-fit items-center gap-2 rounded-full border border-accent/30 bg-accent/10 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-accent">
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-accent" />
              {branding.tagline}
            </span>
            <h1 className="text-4xl font-black leading-tight tracking-tight md:text-6xl">
              Powering Your Devices with <span className="bg-[var(--gradient-accent)] bg-clip-text text-transparent">Reliable Components</span>.
            </h1>
            <p className="mt-4 max-w-lg text-base text-primary-foreground/80 md:text-lg">
              Arduino boards, sensors, lithium batteries, BMS, resistors, repair tools & more — original parts delivered fast across Lagos & nationwide.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
            </div>

            {/* Hero search */}
            <div className="mt-6 max-w-lg">
              <form
                onSubmit={(e) => { e.preventDefault(); submitSearch(q); }}
                className="relative"
              >
                <Search className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-primary/60" />
                <input
                  value={q}
                  onChange={(e) => setQ(e.target.value)}
                  onFocus={() => setFocused(true)}
                  onBlur={() => setTimeout(() => setFocused(false), 150)}
                  placeholder="Search components, batteries, sensors…"
                  className="h-12 w-full rounded-full border border-white/15 bg-white/10 pl-12 pr-28 text-sm text-primary-foreground placeholder:text-primary-foreground/60 outline-none backdrop-blur focus:border-accent focus:bg-white/15"
                  aria-label="Search products"
                />
                <button
                  type="submit"
                  className="absolute right-1.5 top-1/2 -translate-y-1/2 rounded-full bg-accent px-4 py-2 text-xs font-bold text-accent-foreground hover:bg-accent/90"
                >
                  Search
                </button>
                {focused && (
                  <div className="absolute left-0 right-0 top-full z-20 mt-2 rounded-2xl border border-border bg-card p-3 text-foreground shadow-xl">
                    <p className="px-1 pb-2 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                      e.g: 3s BMS, 18650 cells, bulk convert
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {samples.map((s) => (
                        <button
                          key={s}
                          type="button"
                          onMouseDown={(e) => { e.preventDefault(); setQ(s); submitSearch(s); }}
                          className="rounded-full border border-border bg-secondary px-3 py-1.5 text-xs font-medium hover:border-accent hover:text-accent-foreground"
                        >
                          {s}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </form>
            </div>

            {/* CTAs */}
            <div className="mt-5 flex flex-wrap gap-3">
              <Link
                to="/shop"
                className="inline-flex items-center gap-2 rounded-full bg-[var(--whatsapp)] px-7 py-3.5 text-sm font-bold text-white shadow-lg ring-2 ring-white/30 transition-transform hover:scale-105"
              >
                Shop Products <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/bulk-orders"
                className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/5 px-6 py-3 text-sm font-bold backdrop-blur hover:bg-white/10"
              >
                <Package className="h-4 w-4" /> Bulk Orders
              </Link>
            </div>
            <div className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-xs text-primary-foreground/70">
              <span className="flex items-center gap-1.5"><ShieldCheck className="h-4 w-4 text-accent" /> Original parts</span>
              <span className="flex items-center gap-1.5"><Truck className="h-4 w-4 text-accent" /> 24–48hr Lagos</span>
              <span className="flex items-center gap-1.5"><Headset className="h-4 w-4 text-accent" /> Tech support</span>
            </div>
          </div>
          {/* Floating product collage */}
          <div className="relative hidden h-[460px] md:block">
            {heroImages.map((img, i) => {
              const positions = [
                "top-0 left-10 w-44 rotate-[-8deg]",
                "top-12 right-0 w-52 rotate-[6deg]",
                "top-48 left-0 w-40 rotate-[4deg]",
                "bottom-4 left-32 w-48 rotate-[-4deg]",
                "bottom-0 right-8 w-36 rotate-[10deg]",
              ];
              return (
                <div key={i} className={`absolute ${positions[i]} rounded-2xl border border-white/20 bg-white p-2 shadow-2xl`}>
                  <img src={img} alt="Featured product" className="aspect-square w-full rounded-lg object-cover" />
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* QUICK CATEGORIES */}
      <section className="mx-auto max-w-7xl px-4 py-12">
        <div className="mb-6 flex items-end justify-between">
          <div>
            <h2 className="text-2xl font-extrabold tracking-tight md:text-3xl">Shop by Category</h2>
            <p className="text-sm text-muted-foreground">Find the exact part for your build.</p>
          </div>
          <Link to="/shop" className="hidden text-sm font-semibold text-primary hover:text-accent-foreground md:flex md:items-center md:gap-1">
            View all <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
          {topCats.map((c) => {
            const Icon = CATEGORY_ICONS[c.name] ?? Cpu;
            return (
              <Link
                key={c.slug}
                to="/shop"
                search={{ q: "", cat: c.slug } as never}
                className="group flex flex-col items-start gap-3 rounded-2xl border border-border bg-card p-4 shadow-[var(--shadow-card)] transition-all hover:-translate-y-1 hover:border-accent hover:shadow-[var(--shadow-elevated)]"
              >
                <span className="grid h-12 w-12 place-items-center rounded-xl bg-[var(--gradient-accent)] text-primary">
                  <Icon className="h-6 w-6" />
                </span>
                <div>
                  <p className="text-sm font-bold leading-tight">{titleCase(c.name)}</p>
                  <p className="mt-1 text-xs text-muted-foreground">{c.count} products</p>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* BEST SELLERS */}
      <section className="bg-secondary/40 py-12">
        <div className="mx-auto max-w-7xl px-4">
          <div className="mb-6 flex items-end justify-between">
            <div>
              <h2 className="text-2xl font-extrabold tracking-tight md:text-3xl">Best Sellers</h2>
              <p className="text-sm text-muted-foreground">Loved by Nigerian engineers & hobbyists.</p>
            </div>
            <Link to="/shop" className="text-sm font-semibold text-primary hover:underline">See all</Link>
          </div>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
            {sellers.map((p) => <ProductCard key={p.id} p={p} />)}
          </div>
        </div>
      </section>

      {/* WHY US */}
      <section className="mx-auto max-w-7xl px-4 py-14">
        <div className="grid gap-4 md:grid-cols-4">
          {[
            { icon: ShieldCheck, t: "Original & tested", d: "Every component verified before shipping." },
            { icon: Truck, t: "Fast Lagos delivery", d: "24–48hr delivery within Lagos." },
            { icon: Zap, t: "Bulk pricing", d: "Discounts for makers & resellers." },
            { icon: Headset, t: "Technical support", d: "Talk to a real technician on WhatsApp." },
          ].map((x) => (
            <div key={x.t} className="rounded-2xl border border-border bg-card p-5 shadow-[var(--shadow-card)]">
              <span className="grid h-10 w-10 place-items-center rounded-lg bg-primary text-primary-foreground">
                <x.icon className="h-5 w-5" />
              </span>
              <h3 className="mt-3 text-base font-bold">{x.t}</h3>
              <p className="text-sm text-muted-foreground">{x.d}</p>
            </div>
          ))}
        </div>
      </section>

      {/* FEATURED COLLECTIONS */}
      <section className="mx-auto max-w-7xl px-4 pb-14">
        <h2 className="mb-6 text-2xl font-extrabold tracking-tight md:text-3xl">Featured Collections</h2>
        <div className="grid gap-4 md:grid-cols-3">
          {(customCollections.length > 0 ? customCollections.map((c) => ({ t: c.title, d: c.description, cat: c.category_slug, img: c.image_url })) : [
            { t: "Lithium Power Pack", d: "Cells, BMS & chargers", cat: "LITHIUM BATTERIES & ACCESSORIES" },
            { t: "Maker's Toolkit", d: "Repair tools & supplies", cat: "DIY REPAIR TOOLS" },
            { t: "Sensor Starter", d: "Wireless & signal modules", cat: "SENSOR & WIRELESS SIGNALS" },
          ].map((c) => ({ t: c.t, d: c.d, cat: c.cat, img: undefined as string | undefined }))).map((col) => (
            <Link
              key={col.t}
              to="/shop"
              search={{ q: "", cat: customCollections.length > 0 ? col.cat : slugify(col.cat) } as never}
              className="group relative flex h-44 flex-col justify-end overflow-hidden rounded-2xl border border-border p-5 text-primary-foreground shadow-[var(--shadow-card)] transition-all hover:-translate-y-1 hover:shadow-[var(--shadow-elevated)]"
              style={col.img ? { backgroundImage: `linear-gradient(rgba(0,0,0,0.45),rgba(0,0,0,0.55)), url(${col.img})`, backgroundSize: "cover", backgroundPosition: "center" } : { background: "var(--gradient-hero)" }}
            >
              <div className="absolute inset-0 opacity-30 transition-opacity group-hover:opacity-50" style={{ background: "var(--gradient-accent)" }} />
              <div className="relative">
                <p className="text-xs font-semibold uppercase tracking-wider text-accent">Collection</p>
                <h3 className="mt-1 text-xl font-extrabold">{col.t}</h3>
                <p className="text-sm text-primary-foreground/80">{col.d}</p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* WHATSAPP CTA */}
      <section className="mx-auto max-w-7xl px-4 pb-14">
        <div className="relative overflow-hidden rounded-3xl bg-primary p-8 text-primary-foreground md:p-12">
          <div className="absolute -right-20 -top-20 h-80 w-80 rounded-full opacity-30 blur-3xl" style={{ background: "var(--gradient-accent)" }} />
          <div className="relative grid items-center gap-6 md:grid-cols-[1fr_auto]">
            <div>
              <h2 className="text-2xl font-extrabold md:text-3xl">Not sure what to buy?</h2>
              <p className="mt-2 text-primary-foreground/80">
                Chat with a real technician on WhatsApp. We'll help you pick the right parts for your project.
              </p>
            </div>
            <a
              href={waLink("Hi EmacJr, I need help choosing components for my project.")}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center justify-center gap-2 rounded-full bg-[var(--whatsapp)] px-6 py-3 text-sm font-bold text-white shadow-lg transition-transform hover:scale-105"
            >
              <MessageCircle className="h-5 w-5" /> Message Us Now
            </a>
          </div>
        </div>
      </section>

      {/* TESTIMONIALS */}
      <section className="mx-auto max-w-7xl px-4 pb-16">
        <h2 className="mb-6 text-2xl font-extrabold tracking-tight md:text-3xl">What Builders Say</h2>
        <div className="grid gap-4 md:grid-cols-3">
          {[
            { n: "Tunde A.", r: "Robotics Engineer, Lagos", q: "Delivered to Yaba the next morning. Parts were original — works perfectly in my robot arm." },
            { n: "Chioma E.", r: "EEE Student, UNILAG", q: "Best prices on Arduino in Nigeria. The WhatsApp support helped me pick the right sensors." },
            { n: "Ibrahim O.", r: "Solar Installer, Abuja", q: "Bought BMS boards in bulk — saved a lot. Reliable supplier, will keep ordering." },
          ].map((t) => (
            <div key={t.n} className="rounded-2xl border border-border bg-card p-5 shadow-[var(--shadow-card)]">
              <div className="flex gap-0.5 text-accent">{Array.from({ length: 5 }).map((_, i) => <Star key={i} className="h-4 w-4 fill-current" />)}</div>
              <p className="mt-3 text-sm text-foreground/90">"{t.q}"</p>
              <p className="mt-4 text-sm font-bold">{t.n}</p>
              <p className="text-xs text-muted-foreground">{t.r}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

function titleCase(s: string) {
  return s
    .toLowerCase()
    .replace(/\b\w/g, (c) => c.toUpperCase())
    .replace(/\(([^)]+)\)/g, (_, x) => `(${x.toUpperCase()})`);
}
