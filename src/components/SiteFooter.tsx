import { Link } from "@tanstack/react-router";
import { MessageCircle, MapPin, Phone, Mail, Zap } from "lucide-react";
import { WHATSAPP_NUMBER, STORE_PHONE, STORE_EMAIL, STORE_ADDRESS, waLink } from "@/lib/cart";

export function SiteFooter() {
  return (
    <footer className="mt-20 bg-primary text-primary-foreground">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 md:grid-cols-4">
        <div>
          <div className="flex items-center gap-2 font-bold">
            <span className="grid h-9 w-9 place-items-center rounded-lg bg-[var(--gradient-accent)] text-primary">
              <Zap className="h-5 w-5" strokeWidth={2.5} />
            </span>
            <span className="text-lg">EmacJr Electronics</span>
          </div>
          <p className="mt-3 text-sm text-primary-foreground/70">
            Nigeria's trusted source for original electronic components, batteries, modules & DIY tools.
          </p>
        </div>

        <div>
          <h4 className="mb-3 text-sm font-semibold uppercase tracking-wider text-accent">Shop</h4>
          <ul className="space-y-2 text-sm text-primary-foreground/80">
            <li><Link to="/shop">All Products</Link></li>
            <li><Link to="/bulk-orders">Bulk Orders</Link></li>
            <li><Link to="/services">Technical Services</Link></li>
            <li><Link to="/about">About Us</Link></li>
            <li><Link to="/contact">Contact</Link></li>
            <li><Link to="/faqs">FAQs</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="mb-3 text-sm font-semibold uppercase tracking-wider text-accent">Reach Us</h4>
          <ul className="space-y-2 text-sm text-primary-foreground/80">
            <li className="flex items-start gap-2"><MapPin className="mt-0.5 h-4 w-4 text-accent" /> {STORE_ADDRESS}</li>
            <li className="flex items-start gap-2"><Phone className="mt-0.5 h-4 w-4 text-accent" /> {STORE_PHONE}</li>
            <li className="flex items-start gap-2"><Mail className="mt-0.5 h-4 w-4 text-accent" /> {STORE_EMAIL}</li>
          </ul>
        </div>

        <div>
          <h4 className="mb-3 text-sm font-semibold uppercase tracking-wider text-accent">Order on WhatsApp</h4>
          <p className="mb-3 text-sm text-primary-foreground/70">
            Talk to a technician. Get bulk pricing in minutes.
          </p>
          <a
            href={waLink("Hi EmacJr, I'd like to place an order.")}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-2 rounded-full bg-[var(--whatsapp)] px-4 py-2 text-sm font-semibold text-white shadow-md transition-transform hover:scale-105"
          >
            <MessageCircle className="h-4 w-4" /> Chat Now
          </a>
        </div>
      </div>
      <div className="border-t border-white/5 px-4 py-5 text-center text-xs text-primary-foreground/50">
        © {new Date().getFullYear()} EmacJr Electronics. Delivery across Nigeria. Paystack & Flutterwave accepted.
        {" • "}WhatsApp: +{WHATSAPP_NUMBER}
      </div>
    </footer>
  );
}