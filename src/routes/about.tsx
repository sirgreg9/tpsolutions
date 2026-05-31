import { createFileRoute, Link } from "@tanstack/react-router";
import { ShieldCheck, Truck, Headset, Zap, MessageCircle } from "lucide-react";
import { waLink } from "@/lib/cart";

export const Route = createFileRoute("/about")({
  head: () => ({
    meta: [
      { title: "About EmacJr Electronics — Nigeria's Trusted Components Store" },
      { name: "description", content: "EmacJr Electronics supplies original components, batteries, BMS, sensors & DIY tools to engineers and makers across Nigeria from our base in Mushin, Lagos." },
      { property: "og:title", content: "About EmacJr Electronics" },
      { property: "og:description", content: "Original components, fast Lagos delivery, real technical support." },
    ],
  }),
  component: About,
});

function About() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-12">
      <span className="text-xs font-semibold uppercase tracking-wider text-primary">About Us</span>
      <h1 className="mt-2 text-4xl font-extrabold tracking-tight md:text-5xl">Powering Nigeria's makers, one component at a time.</h1>
      <p className="mt-5 text-lg text-muted-foreground">
        EmacJr Electronics is a Lagos-based supplier of original electronic components, lithium batteries, BMS protection boards,
        sensors, Arduino modules and DIY repair tools. We serve engineers, students, solar installers, e-bike builders and hobbyists
        across Nigeria — combining wholesale pricing with the personal touch of WhatsApp service.
      </p>

      <div className="mt-10 grid gap-4 md:grid-cols-2">
        {[
          { icon: ShieldCheck, t: "Original, tested parts", d: "We source directly from verified suppliers and bench-test sensitive items before they ship." },
          { icon: Truck, t: "Fast delivery", d: "24–48hr delivery in Lagos. 2–5 days nationwide via trusted dispatch partners." },
          { icon: Headset, t: "Real technical support", d: "Chat directly with a technician on WhatsApp — get help choosing parts for your build." },
          { icon: Zap, t: "Bulk-friendly", d: "Special pricing for installers, resellers and educational institutions." },
        ].map((x) => (
          <div key={x.t} className="rounded-2xl border border-border bg-card p-5 shadow-[var(--shadow-card)]">
            <span className="grid h-10 w-10 place-items-center rounded-lg bg-primary text-primary-foreground"><x.icon className="h-5 w-5" /></span>
            <h3 className="mt-3 font-bold">{x.t}</h3>
            <p className="text-sm text-muted-foreground">{x.d}</p>
          </div>
        ))}
      </div>

      <div className="mt-12 grid grid-cols-3 gap-3 text-center">
        {[["5,000+", "Happy customers"], ["250+", "Products in stock"], ["18", "Component categories"]].map(([n, l]) => (
          <div key={l} className="rounded-2xl bg-primary p-5 text-primary-foreground">
            <p className="text-2xl font-black text-accent md:text-3xl">{n}</p>
            <p className="text-xs text-primary-foreground/80">{l}</p>
          </div>
        ))}
      </div>

      <div className="mt-10 flex flex-wrap gap-3">
        <Link to="/shop" className="rounded-full bg-primary px-6 py-3 text-sm font-bold text-primary-foreground">Browse Products</Link>
        <a href={waLink("Hi EmacJr!")} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 rounded-full bg-[var(--whatsapp)] px-6 py-3 text-sm font-bold text-white"><MessageCircle className="h-4 w-4" /> Chat on WhatsApp</a>
      </div>
    </div>
  );
}