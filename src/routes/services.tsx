import { createFileRoute } from "@tanstack/react-router";
import { Wrench, BatteryFull, Cpu, MessageCircle, Clock, ShieldCheck, Headset } from "lucide-react";
import { waLink } from "@/lib/cart";

export const Route = createFileRoute("/services")({
  head: () => ({
    meta: [
      { title: "Technical Services & Repairs — EmacJr Electronics" },
      { name: "description", content: "Device upgrades, lithium battery replacements, and one-on-one technical consultation in Lagos. Skilled technicians, fair pricing." },
      { property: "og:title", content: "Technical Services & Repairs — EmacJr Electronics" },
      { property: "og:description", content: "Upgrades, battery swaps, expert consultation. Lagos workshop." },
    ],
  }),
  component: Services,
});

const SERVICES = [
  {
    icon: Cpu,
    t: "Device Upgrades",
    d: "Boost performance on inverters, power banks, robotics builds, and DIY electronics. We source the right components and install them in-shop.",
    points: ["Inverter capacity upgrades", "Power bank cell swaps", "PCB rework & mods", "Solar charge controller tuning"],
    cta: "I need a device upgrade",
  },
  {
    icon: BatteryFull,
    t: "Battery Replacements",
    d: "Lithium pack rebuilds for laptops, e-bikes, power tools, and custom packs. Spot-welded with quality 18650 / 21700 cells and BMS.",
    points: ["Laptop battery rebuilds", "E-bike & scooter packs", "Power tool cell swaps", "Custom packs with BMS"],
    cta: "Book a battery replacement",
  },
  {
    icon: Headset,
    t: "Technical Consultation",
    d: "Talk to a real engineer. Project review, BOM optimisation, troubleshooting, and design feedback — by WhatsApp or in person.",
    points: ["Project & circuit review", "BOM cost optimisation", "Live troubleshooting", "Sourcing guidance"],
    cta: "Book a consultation",
  },
];

function Services() {
  return (
    <div>
      {/* HERO */}
      <section className="relative overflow-hidden text-primary-foreground" style={{ background: "var(--gradient-hero)" }}>
        <div className="mx-auto max-w-7xl px-4 py-14 md:py-20">
          <span className="mb-4 inline-flex w-fit items-center gap-2 rounded-full border border-accent/30 bg-accent/10 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-accent">
            <Wrench className="h-3.5 w-3.5" /> Technical Services
          </span>
          <h1 className="text-4xl font-black leading-tight tracking-tight md:text-6xl">
            Repairs, Upgrades & <span className="bg-[var(--gradient-accent)] bg-clip-text text-transparent">Expert Help</span>.
          </h1>
          <p className="mt-4 max-w-2xl text-base text-primary-foreground/80 md:text-lg">
            Our Lagos workshop fixes, upgrades and rebuilds the electronics you depend on. No guesswork — just trained technicians and original parts.
          </p>
        </div>
      </section>

      {/* SERVICES GRID */}
      <section className="mx-auto max-w-7xl px-4 py-14">
        <div className="grid gap-6 md:grid-cols-3">
          {SERVICES.map((s) => (
            <div key={s.t} className="flex flex-col rounded-2xl border border-border bg-card p-6 shadow-[var(--shadow-card)] transition-all hover:-translate-y-1 hover:shadow-[var(--shadow-elevated)]">
              <span className="grid h-12 w-12 place-items-center rounded-xl bg-[var(--gradient-accent)] text-primary">
                <s.icon className="h-6 w-6" />
              </span>
              <h3 className="mt-4 text-xl font-extrabold">{s.t}</h3>
              <p className="mt-2 text-sm text-muted-foreground">{s.d}</p>
              <ul className="mt-4 space-y-1.5 text-sm">
                {s.points.map((p) => (
                  <li key={p} className="flex items-start gap-2">
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-accent" /> {p}
                  </li>
                ))}
              </ul>
              <a
                href={waLink(`Hi EmacJr, ${s.cta.toLowerCase()}.`)}
                target="_blank"
                rel="noreferrer"
                className="mt-6 inline-flex items-center justify-center gap-2 rounded-full bg-[var(--whatsapp)] px-4 py-2.5 text-sm font-bold text-white"
              >
                <MessageCircle className="h-4 w-4" /> {s.cta}
              </a>
            </div>
          ))}
        </div>
      </section>

      {/* PROCESS */}
      <section className="bg-secondary/40 py-14">
        <div className="mx-auto max-w-7xl px-4">
          <h2 className="text-2xl font-extrabold tracking-tight md:text-3xl">How It Works</h2>
          <div className="mt-6 grid gap-4 md:grid-cols-4">
            {[
              { n: "1", t: "Describe your issue", d: "WhatsApp us photos & details." },
              { n: "2", t: "Get a quote", d: "Free diagnosis & fixed-price estimate." },
              { n: "3", t: "Drop off / ship", d: "Walk in at Mushin or send via courier." },
              { n: "4", t: "Collect & test", d: "30-day warranty on all repairs." },
            ].map((s) => (
              <div key={s.n} className="rounded-2xl border border-border bg-card p-5 shadow-[var(--shadow-card)]">
                <span className="grid h-9 w-9 place-items-center rounded-full bg-primary text-sm font-bold text-primary-foreground">{s.n}</span>
                <h3 className="mt-3 text-base font-bold">{s.t}</h3>
                <p className="text-sm text-muted-foreground">{s.d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* TRUST + CTA */}
      <section className="mx-auto max-w-7xl px-4 py-14">
        <div className="relative overflow-hidden rounded-3xl bg-primary p-8 text-primary-foreground md:p-12">
          <div className="absolute -right-20 -top-20 h-80 w-80 rounded-full opacity-30 blur-3xl" style={{ background: "var(--gradient-accent)" }} />
          <div className="relative grid items-center gap-6 md:grid-cols-[1fr_auto]">
            <div>
              <div className="flex flex-wrap gap-x-6 gap-y-2 text-xs text-primary-foreground/80">
                <span className="flex items-center gap-1.5"><ShieldCheck className="h-4 w-4 text-accent" /> 30-day warranty</span>
                <span className="flex items-center gap-1.5"><Clock className="h-4 w-4 text-accent" /> 24–72hr turnaround</span>
                <span className="flex items-center gap-1.5"><Wrench className="h-4 w-4 text-accent" /> Certified technicians</span>
              </div>
              <h2 className="mt-3 text-2xl font-extrabold md:text-3xl">Ready to fix or upgrade?</h2>
              <p className="mt-2 text-primary-foreground/80">Send a photo of your device — we'll quote within the hour.</p>
            </div>
            <a
              href={waLink("Hi EmacJr, I need a repair/upgrade quote.")}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center justify-center gap-2 rounded-full bg-[var(--whatsapp)] px-6 py-3 text-sm font-bold text-white shadow-lg transition-transform hover:scale-105"
            >
              <MessageCircle className="h-5 w-5" /> Get a Free Quote
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}