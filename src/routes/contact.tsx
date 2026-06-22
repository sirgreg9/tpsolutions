import { createFileRoute } from "@tanstack/react-router";
import { MapPin, Phone, Mail, MessageCircle, Clock } from "lucide-react";
import { waLink, STORE_PHONE, STORE_EMAIL, STORE_ADDRESS, STORE_HOURS, WHATSAPP_NUMBER } from "@/lib/cart";

export const Route = createFileRoute("/contact")({
  head: () => ({
    meta: [
      { title: "Contact EmacJr Electronics — Lagos, Nigeria" },
      { name: "description", content: "Reach EmacJr Electronics by WhatsApp, phone or email. 131 Agege Motor Road, Idi-Oro Mushin, Lagos. Nationwide delivery available." },
    ],
  }),
  component: Contact,
});

function Contact() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-12">
      <h1 className="text-4xl font-extrabold tracking-tight md:text-5xl">Get in Touch</h1>
      <p className="mt-3 max-w-xl text-muted-foreground">
        For fastest response, message us on WhatsApp. We typically reply within 10 minutes during business hours.
      </p>

      <div className="mt-8 grid gap-4 md:grid-cols-2">
        <a href={waLink("Hi EmacJr!")} target="_blank" rel="noreferrer" className="flex items-start gap-4 rounded-2xl border border-border bg-card p-5 shadow-[var(--shadow-card)] hover:border-[var(--whatsapp)]">
          <span className="grid h-12 w-12 place-items-center rounded-xl bg-[var(--whatsapp)] text-white"><MessageCircle className="h-6 w-6" /></span>
          <div>
            <h3 className="font-bold">WhatsApp <span className="ml-1 rounded-full bg-[var(--whatsapp)]/15 px-2 py-0.5 text-[10px] font-bold uppercase text-[var(--whatsapp)]">Fastest</span></h3>
            <p className="text-sm text-muted-foreground">+{WHATSAPP_NUMBER}</p>
            <p className="mt-1 text-xs text-muted-foreground">Replies in ~10 minutes</p>
          </div>
        </a>
        <a href={`tel:${STORE_PHONE}`} className="flex items-start gap-4 rounded-2xl border border-border bg-card p-5 shadow-[var(--shadow-card)]">
          <span className="grid h-12 w-12 place-items-center rounded-xl bg-primary text-primary-foreground"><Phone className="h-6 w-6" /></span>
          <div><h3 className="font-bold">Phone</h3><p className="text-sm text-muted-foreground">{STORE_PHONE}</p></div>
        </a>
        <a href={`mailto:${STORE_EMAIL}`} className="flex items-start gap-4 rounded-2xl border border-border bg-card p-5 shadow-[var(--shadow-card)]">
          <span className="grid h-12 w-12 place-items-center rounded-xl bg-primary text-primary-foreground"><Mail className="h-6 w-6" /></span>
          <div><h3 className="font-bold">Email</h3><p className="text-sm text-muted-foreground">{STORE_EMAIL}</p></div>
        </a>
        <div className="flex items-start gap-4 rounded-2xl border border-border bg-card p-5 shadow-[var(--shadow-card)]">
          <span className="grid h-12 w-12 place-items-center rounded-xl bg-primary text-primary-foreground"><MapPin className="h-6 w-6" /></span>
          <div>
            <h3 className="font-bold">Store</h3>
            <p className="text-sm text-muted-foreground">{STORE_ADDRESS}</p>
            <p className="mt-1 flex items-center gap-1 text-xs text-muted-foreground"><Clock className="h-3 w-3" /> {STORE_HOURS}</p>
          </div>
        </div>
      </div>
    </div>
  );
}