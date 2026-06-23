import { Link, useNavigate, useRouterState } from "@tanstack/react-router";
import { Search, ShoppingCart, Menu, X, Zap, User } from "lucide-react";
import { useState } from "react";
import { useCart } from "@/lib/cart";
import { useAuth } from "@/lib/auth";
import { useSettings } from "@/lib/settings";

export function SiteHeader() {
  const { count } = useCart();
  const { user, isStaff } = useAuth();
  const { branding } = useSettings();
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const navigate = useNavigate();
  const path = useRouterState({ select: (s) => s.location.pathname });

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    navigate({ to: "/shop", search: { q, cat: "" } as never });
    setOpen(false);
  };

  const navItem = (to: string, label: string) => (
    <Link
      to={to}
      onClick={() => setOpen(false)}
      className={`text-sm font-medium transition-colors hover:text-accent ${
        path === to ? "text-accent" : "text-primary-foreground/80"
      }`}
    >
      {label}
    </Link>
  );

  return (
    <header className="sticky top-0 z-40 border-b border-white/5 bg-primary text-primary-foreground backdrop-blur supports-[backdrop-filter]:bg-primary/95">
      <div className="mx-auto flex max-w-7xl items-center gap-3 px-4 py-3">
        <Link to="/" className="flex items-center gap-2 font-bold tracking-tight">
          <span className="grid h-9 w-9 place-items-center rounded-lg bg-[var(--gradient-accent)] text-primary shadow-md">
            <Zap className="h-5 w-5" strokeWidth={2.5} />
          </span>
          <span className="text-lg">
            {branding.site_name}<span className="text-accent">.</span>
          </span>
        </Link>

        <form onSubmit={submit} className="hidden flex-1 md:flex">
          <div className="relative w-full max-w-xl">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-primary/60" />
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search Arduino, sensors, batteries…"
              className="h-10 w-full rounded-full border border-white/10 bg-white/10 pl-10 pr-4 text-sm text-primary-foreground placeholder:text-primary-foreground/50 outline-none focus:border-accent focus:bg-white/15"
            />
          </div>
        </form>

        <nav className="ml-auto hidden items-center gap-6 md:flex">
          {navItem("/shop", "Shop")}
          {navItem("/bulk-orders", "Bulk Orders")}
          {navItem("/services", "Services")}
          {navItem("/about", "About")}
          {navItem("/contact", "Contact")}
          {navItem("/faqs", "FAQs")}
        </nav>

        <Link
          to="/cart"
          className="relative grid h-10 w-10 place-items-center rounded-full bg-white/10 hover:bg-white/15"
          aria-label="Cart"
        >
          <ShoppingCart className="h-5 w-5" />
          {count > 0 && (
            <span className="absolute -right-1 -top-1 grid h-5 min-w-5 place-items-center rounded-full bg-accent px-1 text-[10px] font-bold text-accent-foreground">
              {count}
            </span>
          )}
        </Link>

        <Link
          to={user ? (isStaff ? "/admin" : "/account") as never : "/auth"}
          className="hidden h-10 w-10 place-items-center rounded-full bg-white/10 hover:bg-white/15 md:grid"
          aria-label="Account"
          title={user ? (isStaff ? "Admin" : "Account") : "Sign in"}
        >
          <User className="h-5 w-5" />
        </Link>

        <button
          onClick={() => setOpen((v) => !v)}
          className="grid h-10 w-10 place-items-center rounded-full bg-white/10 md:hidden"
          aria-label="Menu"
        >
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile search always visible */}
      <form onSubmit={submit} className="mx-auto block max-w-7xl px-4 pb-3 md:hidden">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-primary/60" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search components…"
            className="h-11 w-full rounded-full border border-white/10 bg-white/10 pl-10 pr-4 text-sm placeholder:text-primary-foreground/50 outline-none focus:border-accent focus:bg-white/15"
          />
        </div>
      </form>

      {open && (
        <div className="border-t border-white/5 bg-primary md:hidden">
          <div className="mx-auto flex max-w-7xl flex-col gap-1 px-4 py-3">
            {[
              ["/", "Home"],
              ["/shop", "Shop"],
              ["/bulk-orders", "Bulk Orders"],
              ["/services", "Technical Services"],
              ["/about", "About"],
              ["/contact", "Contact"],
              ["/faqs", "FAQs"],
            ].map(([to, label]) => (
              <Link
                key={to}
                to={to}
                onClick={() => setOpen(false)}
                className="rounded-lg px-3 py-2.5 text-sm font-medium hover:bg-white/10"
              >
                {label}
              </Link>
            ))}
          </div>
        </div>
      )}
    </header>
  );
}