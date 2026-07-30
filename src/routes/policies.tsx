import { createFileRoute } from "@tanstack/react-router";
import { useSettings } from "@/lib/settings";

export const Route = createFileRoute("/policies")({
  head: () => ({
    meta: [
      { title: "Shipping, Terms & Privacy — TechPriority Solutions" },
      { name: "description", content: "Delivery timelines, accepted payment methods, warranty cover, bulk order terms, and the privacy policy for TechPriority Solutions / EmacJr Electronics." },
      { property: "og:title", content: "Shipping, Terms & Privacy — TechPriority Solutions" },
      { property: "og:description", content: "Delivery timelines, payment methods, warranty and privacy policy." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Policies,
});

function Policies() {
  const { shipping, legal } = useSettings();
  return (
    <div className="mx-auto max-w-3xl px-4 py-12">
      <h1 className="text-4xl font-extrabold tracking-tight md:text-5xl">Policies</h1>
      <p className="mt-3 text-muted-foreground">Delivery, payment, warranty and legal information.</p>

      <section className="mt-8 rounded-2xl border border-border bg-card p-5 shadow-[var(--shadow-card)]">
        <h2 className="text-2xl font-bold">Shipping &amp; Delivery Policy</h2>
        <dl className="mt-4 space-y-4 text-sm">
          <div>
            <dt className="font-semibold">Lagos delivery</dt>
            <dd className="text-muted-foreground">{shipping.lagos_delivery}</dd>
          </div>
          <div>
            <dt className="font-semibold">Nationwide delivery</dt>
            <dd className="text-muted-foreground">{shipping.nationwide_delivery}</dd>
          </div>
          <div>
            <dt className="font-semibold">Accepted payment methods</dt>
            <dd>
              <ul className="mt-1 list-disc space-y-1 pl-5 text-muted-foreground">
                {shipping.payment_methods.map((m) => (
                  <li key={m}>{m}</li>
                ))}
              </ul>
            </dd>
          </div>
          <div>
            <dt className="font-semibold">Warranty</dt>
            <dd className="text-muted-foreground">{shipping.warranty_text}</dd>
          </div>
          <div>
            <dt className="font-semibold">Bulk orders</dt>
            <dd className="text-muted-foreground">{shipping.bulk_note}</dd>
          </div>
        </dl>
      </section>

      <section className="mt-6 rounded-2xl border border-border bg-card p-5 shadow-[var(--shadow-card)]">
        <h2 className="text-2xl font-bold">Terms &amp; Privacy</h2>
        <h3 className="mt-4 font-semibold">Terms of Sale</h3>
        <p className="mt-1 text-sm text-muted-foreground">{legal.terms_content}</p>
        <h3 className="mt-5 font-semibold">Privacy Policy</h3>
        <p className="mt-1 text-sm text-muted-foreground">{legal.privacy_content}</p>
        <p className="mt-5 text-xs text-muted-foreground">Last updated: {legal.last_updated}</p>
      </section>
    </div>
  );
}