import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Package, Users, ShoppingCart, Inbox, TrendingUp } from "lucide-react";

export const Route = createFileRoute("/_authenticated/admin/")({
  component: Dashboard,
});

function Dashboard() {
  const [stats, setStats] = useState({ products: 0, customers: 0, orders: 0, inquiries: 0, revenue: 0 });
  const [recentOrders, setRecentOrders] = useState<any[]>([]);
  const [recentInq, setRecentInq] = useState<any[]>([]);

  useEffect(() => {
    (async () => {
      const [p, c, o, i, r, ro, ri] = await Promise.all([
        supabase.from("products").select("id", { count: "exact", head: true }),
        supabase.from("customers").select("id", { count: "exact", head: true }),
        supabase.from("orders").select("id", { count: "exact", head: true }),
        supabase.from("inquiries").select("id", { count: "exact", head: true }).eq("status", "new"),
        supabase.from("orders").select("total"),
        supabase.from("orders").select("id, order_number, total, status, created_at, customers(full_name, phone)").order("created_at", { ascending: false }).limit(5),
        supabase.from("inquiries").select("*").order("created_at", { ascending: false }).limit(5),
      ]);
      const revenue = (r.data ?? []).reduce((s: number, x: any) => s + Number(x.total), 0);
      setStats({ products: p.count ?? 0, customers: c.count ?? 0, orders: o.count ?? 0, inquiries: i.count ?? 0, revenue });
      setRecentOrders(ro.data ?? []);
      setRecentInq(ri.data ?? []);
    })();
  }, []);

  const cards = [
    { label: "Products", value: stats.products, icon: Package, to: "/admin/products" },
    { label: "Customers", value: stats.customers, icon: Users, to: "/admin/customers" },
    { label: "Orders", value: stats.orders, icon: ShoppingCart, to: "/admin/orders" },
    { label: "New inquiries", value: stats.inquiries, icon: Inbox, to: "/admin/inquiries" },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold">Dashboard</h1>
        <p className="text-sm text-muted-foreground">Overview of your store.</p>
      </div>
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        {cards.map((c) => (
          <Link key={c.label} to={c.to as never} className="rounded-2xl border bg-card p-4 hover:border-primary">
            <c.icon className="h-5 w-5 text-primary" />
            <p className="mt-3 text-2xl font-black">{c.value}</p>
            <p className="text-xs text-muted-foreground">{c.label}</p>
          </Link>
        ))}
      </div>
      <div className="rounded-2xl border bg-gradient-to-br from-primary to-primary/80 p-6 text-primary-foreground">
        <TrendingUp className="h-5 w-5 text-accent" />
        <p className="mt-3 text-3xl font-black">₦{stats.revenue.toLocaleString()}</p>
        <p className="text-sm text-primary-foreground/80">Total order value (all time)</p>
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        <div className="rounded-2xl border bg-card p-5">
          <h2 className="mb-3 font-bold">Recent orders</h2>
          {recentOrders.length === 0 ? <p className="text-sm text-muted-foreground">No orders yet.</p> : (
            <ul className="space-y-2 text-sm">
              {recentOrders.map((o) => (
                <li key={o.id} className="flex justify-between border-b pb-2 last:border-0">
                  <span><span className="font-mono text-xs">{o.order_number}</span> — {o.customers?.full_name ?? "Guest"}</span>
                  <span className="font-bold">₦{Number(o.total).toLocaleString()}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
        <div className="rounded-2xl border bg-card p-5">
          <h2 className="mb-3 font-bold">Recent inquiries</h2>
          {recentInq.length === 0 ? <p className="text-sm text-muted-foreground">None yet.</p> : (
            <ul className="space-y-2 text-sm">
              {recentInq.map((q) => (
                <li key={q.id} className="flex justify-between border-b pb-2 last:border-0">
                  <span>{q.full_name} <span className="text-xs text-muted-foreground">({q.type})</span></span>
                  <span className="text-xs text-muted-foreground">{new Date(q.created_at).toLocaleDateString()}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}