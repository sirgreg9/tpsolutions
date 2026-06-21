import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Package, BadgePercent, Handshake, MessageCircle, CheckCircle2, Truck, ShieldCheck } from "lucide-react";
import { waLink } from "@/lib/cart";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

export const Route = createFileRoute("/bulk-orders")({
  head: () => ({
    meta: [
      { title: "Bulk Orders & Wholesale — EmacJr Electronics Nigeria" },
      { name: "description", content: "Wholesale pricing for resellers, installers and businesses. Low MOQ, custom quotes, and dedicated account support across Nigeria." },
      { property: "og:title", content: "Bulk Orders & Wholesale — EmacJr Electronics" },
      { property: "og:description", content: "Custom pricing, low MOQ, dedicated support for Nigerian businesses." },
    ],
  }),
  component: BulkOrders,
});

function BulkOrders() {
  const [form, setForm] = useState({ name: "", business: "", phone: "", email: "", product: "", qty: "", notes: "" });
  const update = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setForm((f) => ({ ...f, [k]: e.target.value }));

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const { error } = await supabase.from("inquiries").insert({
      type: "bulk", full_name: form.name, business: form.business, phone: form.phone,
      email: form.email, product: form.product, quantity: form.qty, message: form.notes,
    });
    if (error) toast.error(error.message);
    else toast.success("Inquiry sent!");
    const msg = [
      "*Bulk Order Inquiry*",
      `Name: ${form.name}`,
      `Business: ${form.business}`,
      `Phone: ${form.phone}`,
      `Email: ${form.email}`,
      `Product(s): ${form.product}`,
      `Quantity: ${form.qty}`,
      `Notes: ${form.notes}`,
    ].join("\n");
    window.open(waLink(msg), "_blank");
  };

  return (
    <div>
      {/* HERO */}
      <section className="relative overflow-hidden text-primary-foreground" style={{ background: "var(--gradient-hero)" }}>
        <div className="mx-auto max-w-7xl px-4 py-14 md:py-20">
          <span className="mb-4 inline-flex w-fit items-center gap-2 rounded-full border border-accent/30 bg-accent/10 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-accent">
            <Package className="h-3.5 w-3.5" /> Wholesale
          </span>
          <h1 className="text-4xl font-black leading-tight tracking-tight md:text-6xl">
            Bulk Orders <span className="bg-[var(--gradient-accent)] bg-clip-text text-transparent">Built for Business</span>.
          </h1>
          <p className="mt-4 max-w-2xl text-base text-primary-foreground/80 md:text-lg">
            Resellers, installers, schools, OEMs — get custom pricing on the components you order most. Low MOQs, fast quotes, dedicated account manager.
          </p>
        </div>
      </section>

      {/* BENEFITS */}
      <section className="mx-auto max-w-7xl px-4 py-14">
        <div className="grid gap-4 md:grid-cols-3">
          {[
            { icon: BadgePercent, t: "Custom Pricing", d: "Volume-tiered discounts. The more you order, the lower the unit price." },
            { icon: Package, t: "Low MOQ", d: "Most SKUs from 50 units. Mix & match across categories to reach tiers." },
            { icon: Handshake, t: "Business Partnerships", d: "Long-term supply agreements, net-7 terms after 3 orders." },
            { icon: Truck, t: "Priority Dispatch", d: "Bulk orders ship within 24hrs in Lagos, 2–4 days nationwide." },
            { icon: ShieldCheck, t: "Quality Guarantee", d: "Batch-tested. Free replacement on DOA units within 14 days." },
            { icon: MessageCircle, t: "Dedicated Manager", d: "Direct WhatsApp line to your account rep — no call centres." },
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

      {/* PRICING TIERS */}
      <section className="bg-secondary/40 py-14">
        <div className="mx-auto max-w-7xl px-4">
          <h2 className="text-2xl font-extrabold tracking-tight md:text-3xl">Volume Discount Tiers</h2>
          <p className="mt-2 text-sm text-muted-foreground">Indicative tiers. Exact pricing depends on SKU & availability.</p>
          <div className="mt-6 grid gap-4 md:grid-cols-4">
            {[
              { t: "Starter", q: "50 – 199 units", d: "Up to 8% off retail", h: false },
              { t: "Reseller", q: "200 – 499 units", d: "Up to 15% off retail", h: true },
              { t: "Distributor", q: "500 – 1,999 units", d: "Up to 22% off retail", h: false },
              { t: "OEM / Enterprise", q: "2,000+ units", d: "Custom quote & contract", h: false },
            ].map((p) => (
              <div key={p.t} className={`rounded-2xl border p-5 shadow-[var(--shadow-card)] ${p.h ? "border-accent bg-primary text-primary-foreground" : "border-border bg-card"}`}>
                <p className={`text-xs font-bold uppercase tracking-wider ${p.h ? "text-accent" : "text-muted-foreground"}`}>{p.t}</p>
                <p className="mt-2 text-xl font-extrabold">{p.q}</p>
                <p className={`mt-1 text-sm ${p.h ? "text-primary-foreground/80" : "text-muted-foreground"}`}>{p.d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* INQUIRY FORM */}
      <section className="mx-auto max-w-4xl px-4 py-14">
        <div className="rounded-3xl border border-border bg-card p-6 shadow-[var(--shadow-card)] md:p-10">
          <h2 className="text-2xl font-extrabold tracking-tight md:text-3xl">Request a Bulk Quote</h2>
          <p className="mt-2 text-sm text-muted-foreground">Fill the form — we'll reply on WhatsApp within 1 business hour.</p>
          <form onSubmit={submit} className="mt-6 grid gap-4 md:grid-cols-2">
            {[
              { k: "name", l: "Your name", t: "text", req: true },
              { k: "business", l: "Business name", t: "text", req: false },
              { k: "phone", l: "WhatsApp / Phone", t: "tel", req: true },
              { k: "email", l: "Email", t: "email", req: false },
            ].map((f) => (
              <label key={f.k} className="block text-sm">
                <span className="mb-1 block font-semibold">{f.l}{f.req && <span className="text-accent"> *</span>}</span>
                <input
                  required={f.req}
                  type={f.t}
                  value={form[f.k as keyof typeof form]}
                  onChange={update(f.k as keyof typeof form)}
                  className="h-11 w-full rounded-lg border border-input bg-background px-3 outline-none focus:border-accent"
                />
              </label>
            ))}
            <label className="block text-sm md:col-span-2">
              <span className="mb-1 block font-semibold">Product(s) of interest <span className="text-accent">*</span></span>
              <input required value={form.product} onChange={update("product")} placeholder="e.g. 18650 cells, Arduino Uno, BMS 4S" className="h-11 w-full rounded-lg border border-input bg-background px-3 outline-none focus:border-accent" />
            </label>
            <label className="block text-sm">
              <span className="mb-1 block font-semibold">Estimated quantity <span className="text-accent">*</span></span>
              <input required value={form.qty} onChange={update("qty")} placeholder="e.g. 500 units" className="h-11 w-full rounded-lg border border-input bg-background px-3 outline-none focus:border-accent" />
            </label>
            <label className="block text-sm md:col-span-2">
              <span className="mb-1 block font-semibold">Notes / delivery location</span>
              <textarea value={form.notes} onChange={update("notes")} rows={4} className="w-full rounded-lg border border-input bg-background p-3 outline-none focus:border-accent" />
            </label>
            <div className="md:col-span-2">
              <button type="submit" className="inline-flex items-center gap-2 rounded-full bg-[var(--whatsapp)] px-6 py-3 text-sm font-bold text-white shadow-lg transition-transform hover:scale-105">
                <MessageCircle className="h-4 w-4" /> Send Inquiry via WhatsApp
              </button>
              <p className="mt-3 flex items-center gap-1 text-xs text-muted-foreground"><CheckCircle2 className="h-3 w-3 text-[var(--whatsapp)]" /> Average response time: under 1 hour</p>
            </div>
          </form>
        </div>
      </section>
    </div>
  );
}