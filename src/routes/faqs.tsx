import { createFileRoute } from "@tanstack/react-router";
import { useSettings } from "@/lib/settings";

export const Route = createFileRoute("/faqs")({
  head: () => ({
    meta: [
      { title: "FAQs — EmacJr Electronics" },
      { name: "description", content: "Delivery times, payment, warranty, bulk orders and tech support at EmacJr Electronics Nigeria." },
    ],
  }),
  component: FAQs,
});

const staticFaqs = [
  { q: "Are your components original?", a: "Yes. Every component is sourced from verified suppliers and inspected before shipping. Sensitive items are bench-tested." },
  { q: "Do you offer warranty?", a: "Yes — 7 days replacement on most items, up to 30 days for selected modules. Check the product page for details." },
  { q: "Do you do bulk pricing?", a: "Absolutely. Message us on WhatsApp with your list — we offer special rates for installers, resellers and schools." },
  { q: "Can I order without an account?", a: "Yes. Add to cart and checkout directly via WhatsApp — no signup required." },
  { q: "I don't know which part I need. Can you help?", a: "Yes! Tap the WhatsApp button and describe your project. A real technician will guide you." },
];

function FAQs() {
  const { shipping } = useSettings();
  const faqs = [
    {
      q: "How long does delivery take?",
      a: `Lagos: ${shipping.lagos_delivery}. Nationwide: ${shipping.nationwide_delivery}.`,
    },
    {
      q: "What payment methods do you accept?",
      a: `We accept: ${shipping.payment_methods.join("; ")}.`,
    },
    ...staticFaqs,
  ];
  return (
    <div className="mx-auto max-w-3xl px-4 py-12">
      <h1 className="text-4xl font-extrabold tracking-tight md:text-5xl">Frequently Asked Questions</h1>
      <p className="mt-3 text-muted-foreground">Everything you need to know about ordering from EmacJr.</p>

      <div className="mt-8 space-y-3">
        {faqs.map((f) => (
          <details key={f.q} className="group rounded-2xl border border-border bg-card p-5 shadow-[var(--shadow-card)] open:border-accent">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-3 text-base font-bold">
              <span>{f.q}</span>
              <span className="grid h-6 w-6 place-items-center rounded-full bg-muted text-primary transition-transform group-open:rotate-45">+</span>
            </summary>
            <p className="mt-3 text-sm text-muted-foreground">{f.a}</p>
          </details>
        ))}
      </div>
    </div>
  );
}