import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth";
import {
  ResponsiveContainer, LineChart, Line, XAxis, YAxis, Tooltip, CartesianGrid,
  BarChart, Bar, PieChart, Pie, Cell, Legend,
} from "recharts";
import { TrendingUp, ShoppingBag, Users, Package, AlertTriangle, Inbox } from "lucide-react";

export const Route = createFileRoute("/_authenticated/admin/analytics")({
  head: () => ({ meta: [{ title: "Analytics — Admin" }] }),
  component: AnalyticsPage,
});

const RANGES = [
  { label: "7 days", days: 7 },
  { label: "30 days", days: 30 },
  { label: "90 days", days: 90 },
  { label: "1 year", days: 365 },
];

const STATUS_COLORS: Record<string, string> = {
  pending: "#f59e0b",
  processing: "#3b82f6",
  paid: "#22D3A8",
  shipped: "#8b5cf6",
  delivered: "#00C8FF",
  cancelled: "#ef4444",
  new: "#f59e0b",
  contacted: "#3b82f6",
  resolved: "#22D3A8",
};

function AnalyticsPage() {
  const { isStaff } = useAuth();
  const [days, setDays] = useState(30);
  const [loading, setLoading] = useState(true);
  const [orders, setOrders] = useState<any[]>([]);
  const [orderItems, setOrderItems] = useState<any[]>([]);
  const [customers, setCustomers] = useState<any[]>([]);
  const [inquiries, setInquiries] = useState<any[]>([]);
  const [products, setProducts] = useState<any[]>([]);

  useEffect(() => {
    if (!isStaff) return;
    (async () => {
      setLoading(true);
      const since = new Date(Date.now() - days * 86400_000).toISOString();
      const [o, oi, c, i, p] = await Promise.all([
        supabase.from("orders").select("id, total, status, created_at, customer_id").gte("created_at", since).order("created_at"),
        supabase.from("order_items").select("product_id, product_title, quantity, unit_price, order_id, orders!inner(created_at)").gte("orders.created_at", since),
        supabase.from("customers").select("id, created_at").gte("created_at", since).order("created_at"),
        supabase.from("inquiries").select("id, type, status, created_at").gte("created_at", since),
        supabase.from("products").select("id, title, stock, price, category_id"),
      ]);
      setOrders(o.data ?? []);
      setOrderItems(oi.data ?? []);
      setCustomers(c.data ?? []);
      setInquiries(i.data ?? []);
      setProducts(p.data ?? []);
      setLoading(false);
    })();
  }, [days, isStaff]);

  const totals = useMemo(() => {
    const revenue = orders.reduce((s, o) => s + Number(o.total || 0), 0);
    const aov = orders.length ? revenue / orders.length : 0;
    return {
      revenue,
      aov,
      orderCount: orders.length,
      customerCount: customers.length,
      inquiryCount: inquiries.length,
      lowStock: products.filter((p) => (p.stock ?? 0) > 0 && (p.stock ?? 0) <= 5).length,
      outOfStock: products.filter((p) => (p.stock ?? 0) === 0).length,
    };
  }, [orders, customers, inquiries, products]);

  const daily = useMemo(() => {
    const map = new Map<string, { date: string; revenue: number; orders: number; customers: number }>();
    for (let i = days - 1; i >= 0; i--) {
      const d = new Date(Date.now() - i * 86400_000).toISOString().slice(0, 10);
      map.set(d, { date: d, revenue: 0, orders: 0, customers: 0 });
    }
    orders.forEach((o) => {
      const k = String(o.created_at).slice(0, 10);
      const row = map.get(k); if (row) { row.revenue += Number(o.total || 0); row.orders += 1; }
    });
    customers.forEach((c) => {
      const k = String(c.created_at).slice(0, 10);
      const row = map.get(k); if (row) row.customers += 1;
    });
    return Array.from(map.values());
  }, [orders, customers, days]);

  const statusBreakdown = useMemo(() => {
    const counts: Record<string, number> = {};
    orders.forEach((o) => { counts[o.status || "pending"] = (counts[o.status || "pending"] ?? 0) + 1; });
    return Object.entries(counts).map(([name, value]) => ({ name, value }));
  }, [orders]);

  const topProducts = useMemo(() => {
    const map = new Map<string, { title: string; qty: number; revenue: number }>();
    orderItems.forEach((it) => {
      const key = it.product_title || String(it.product_id);
      const row = map.get(key) ?? { title: key, qty: 0, revenue: 0 };
      row.qty += Number(it.quantity || 0);
      row.revenue += Number(it.quantity || 0) * Number(it.unit_price || 0);
      map.set(key, row);
    });
    return Array.from(map.values()).sort((a, b) => b.revenue - a.revenue).slice(0, 8);
  }, [orderItems]);

  const inquiryTypes = useMemo(() => {
    const counts: Record<string, number> = {};
    inquiries.forEach((i) => { counts[i.type || "general"] = (counts[i.type || "general"] ?? 0) + 1; });
    return Object.entries(counts).map(([name, value]) => ({ name, value }));
  }, [inquiries]);

  if (!isStaff) return <p className="text-sm text-muted-foreground">Staff only.</p>;

  const cards = [
    { label: "Revenue", value: `₦${totals.revenue.toLocaleString()}`, icon: TrendingUp, tint: "text-emerald-500" },
    { label: "Orders", value: totals.orderCount, icon: ShoppingBag, tint: "text-primary" },
    { label: "Avg. order", value: `₦${Math.round(totals.aov).toLocaleString()}`, icon: TrendingUp, tint: "text-cyan-500" },
    { label: "New customers", value: totals.customerCount, icon: Users, tint: "text-violet-500" },
    { label: "Inquiries", value: totals.inquiryCount, icon: Inbox, tint: "text-amber-500" },
    { label: "Low stock", value: totals.lowStock, icon: AlertTriangle, tint: "text-orange-500" },
    { label: "Out of stock", value: totals.outOfStock, icon: Package, tint: "text-red-500" },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
        <div>
          <h1 className="text-2xl font-extrabold">Analytics & monitoring</h1>
          <p className="text-sm text-muted-foreground">Store performance across the selected window.</p>
        </div>
        <div className="flex flex-wrap gap-1 rounded-lg border bg-card p-1">
          {RANGES.map((r) => (
            <button key={r.days} onClick={() => setDays(r.days)}
              className={`rounded-md px-3 py-1.5 text-xs font-semibold transition ${days === r.days ? "bg-primary text-primary-foreground" : "hover:bg-muted"}`}>
              {r.label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 md:grid-cols-4 lg:grid-cols-7">
        {cards.map((c) => (
          <div key={c.label} className="rounded-xl border bg-card p-3">
            <c.icon className={`h-4 w-4 ${c.tint}`} />
            <p className="mt-2 text-lg font-black leading-tight">{c.value}</p>
            <p className="text-[11px] text-muted-foreground">{c.label}</p>
          </div>
        ))}
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Panel title="Revenue trend">
          <ResponsiveContainer width="100%" height={260}>
            <LineChart data={daily} margin={{ left: 4, right: 12, top: 8 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
              <XAxis dataKey="date" tick={{ fontSize: 10 }} tickFormatter={(v) => v.slice(5)} />
              <YAxis tick={{ fontSize: 10 }} tickFormatter={(v) => `₦${(v / 1000).toFixed(0)}k`} />
              <Tooltip formatter={(v: any) => `₦${Number(v).toLocaleString()}`} />
              <Line type="monotone" dataKey="revenue" stroke="#00C8FF" strokeWidth={2} dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </Panel>

        <Panel title="Orders & new customers">
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={daily} margin={{ left: 4, right: 12, top: 8 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
              <XAxis dataKey="date" tick={{ fontSize: 10 }} tickFormatter={(v) => v.slice(5)} />
              <YAxis tick={{ fontSize: 10 }} allowDecimals={false} />
              <Tooltip />
              <Legend wrapperStyle={{ fontSize: 11 }} />
              <Bar dataKey="orders" fill="#00C8FF" />
              <Bar dataKey="customers" fill="#22D3A8" />
            </BarChart>
          </ResponsiveContainer>
        </Panel>

        <Panel title="Order status">
          {statusBreakdown.length === 0 ? <Empty /> : (
            <ResponsiveContainer width="100%" height={260}>
              <PieChart>
                <Pie data={statusBreakdown} dataKey="value" nameKey="name" outerRadius={90} label={(e) => `${e.name} (${e.value})`}>
                  {statusBreakdown.map((s) => <Cell key={s.name} fill={STATUS_COLORS[s.name] ?? "#94a3b8"} />)}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          )}
        </Panel>

        <Panel title="Inquiry types">
          {inquiryTypes.length === 0 ? <Empty /> : (
            <ResponsiveContainer width="100%" height={260}>
              <PieChart>
                <Pie data={inquiryTypes} dataKey="value" nameKey="name" outerRadius={90} label={(e) => `${e.name} (${e.value})`}>
                  {inquiryTypes.map((s, i) => <Cell key={s.name} fill={["#00C8FF","#22D3A8","#8b5cf6","#f59e0b","#ef4444"][i % 5]} />)}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          )}
        </Panel>
      </div>

      <Panel title="Top products by revenue">
        {topProducts.length === 0 ? <Empty /> : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="text-left text-xs uppercase text-muted-foreground">
                <tr><th className="py-2">Product</th><th className="py-2 text-right">Qty sold</th><th className="py-2 text-right">Revenue</th></tr>
              </thead>
              <tbody>
                {topProducts.map((p) => (
                  <tr key={p.title} className="border-t">
                    <td className="py-2 pr-3">{p.title}</td>
                    <td className="py-2 text-right">{p.qty}</td>
                    <td className="py-2 text-right font-bold">₦{p.revenue.toLocaleString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Panel>

      <Panel title="Inventory alerts">
        <InventoryAlerts products={products} />
      </Panel>

      {loading && <p className="text-xs text-muted-foreground">Refreshing…</p>}
    </div>
  );
}

function Panel({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="rounded-2xl border bg-card p-5">
      <h2 className="mb-3 text-sm font-bold uppercase tracking-wide text-muted-foreground">{title}</h2>
      {children}
    </section>
  );
}

function Empty() { return <p className="py-10 text-center text-sm text-muted-foreground">No data in this range.</p>; }

function InventoryAlerts({ products }: { products: any[] }) {
  const low = products.filter((p) => (p.stock ?? 0) > 0 && (p.stock ?? 0) <= 5).slice(0, 10);
  const out = products.filter((p) => (p.stock ?? 0) === 0).slice(0, 10);
  if (low.length === 0 && out.length === 0) return <p className="text-sm text-muted-foreground">All products are in healthy stock. ✓</p>;
  return (
    <div className="grid gap-4 md:grid-cols-2">
      <div>
        <h3 className="mb-2 text-xs font-bold uppercase text-orange-500">Low stock ({low.length})</h3>
        <ul className="space-y-1 text-sm">
          {low.map((p) => <li key={p.id} className="flex justify-between border-b py-1"><span className="truncate pr-2">{p.title}</span><span className="font-bold">{p.stock} left</span></li>)}
          {low.length === 0 && <li className="text-xs text-muted-foreground">None.</li>}
        </ul>
      </div>
      <div>
        <h3 className="mb-2 text-xs font-bold uppercase text-red-500">Out of stock ({out.length})</h3>
        <ul className="space-y-1 text-sm">
          {out.map((p) => <li key={p.id} className="border-b py-1 truncate">{p.title}</li>)}
          {out.length === 0 && <li className="text-xs text-muted-foreground">None.</li>}
        </ul>
      </div>
    </div>
  );
}