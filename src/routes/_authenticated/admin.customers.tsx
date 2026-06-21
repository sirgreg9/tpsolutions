import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Search, Download } from "lucide-react";

export const Route = createFileRoute("/_authenticated/admin/customers")({
  component: CustomersAdmin,
});

function CustomersAdmin() {
  const [items, setItems] = useState<any[]>([]);
  const [q, setQ] = useState("");

  useEffect(() => {
    supabase.from("customers").select("*").order("created_at", { ascending: false }).then(({ data }) => setItems(data ?? []));
  }, []);

  const filtered = items.filter((c) => `${c.full_name ?? ""} ${c.phone ?? ""} ${c.email ?? ""}`.toLowerCase().includes(q.toLowerCase()));

  function exportCsv() {
    const rows = [["Name", "Phone", "Email", "City", "Orders", "Total spent", "Joined"]];
    filtered.forEach((c) => rows.push([c.full_name ?? "", c.phone ?? "", c.email ?? "", c.city ?? "", c.total_orders, c.total_spent, new Date(c.created_at).toISOString()]));
    const csv = rows.map((r) => r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a"); a.href = url; a.download = `customers-${Date.now()}.csv`; a.click();
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div><h1 className="text-2xl font-extrabold">Customers</h1><p className="text-sm text-muted-foreground">{items.length} total</p></div>
        <Button variant="outline" onClick={exportCsv}><Download className="mr-2 h-4 w-4" /> Export CSV</Button>
      </div>
      <div className="relative max-w-md">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input placeholder="Search name, phone, email" value={q} onChange={(e) => setQ(e.target.value)} className="pl-9" />
      </div>
      <div className="overflow-hidden rounded-2xl border bg-card">
        {filtered.length === 0 ? <p className="p-6 text-sm text-muted-foreground">No customers yet.</p> : (
          <table className="w-full text-sm">
            <thead className="border-b bg-muted/40 text-left text-xs uppercase text-muted-foreground"><tr><th className="p-3">Name</th><th className="p-3">Phone</th><th className="p-3">Email</th><th className="p-3">City</th><th className="p-3">Orders</th><th className="p-3">Spent</th><th className="p-3">Joined</th></tr></thead>
            <tbody>
              {filtered.map((c) => (
                <tr key={c.id} className="border-b hover:bg-muted/30">
                  <td className="p-3 font-medium">{c.full_name ?? "—"}</td>
                  <td className="p-3"><a href={`https://wa.me/${(c.phone ?? "").replace(/\D/g, "")}`} target="_blank" rel="noreferrer" className="text-primary hover:underline">{c.phone}</a></td>
                  <td className="p-3 text-muted-foreground">{c.email ?? "—"}</td>
                  <td className="p-3">{c.city ?? "—"}</td>
                  <td className="p-3">{c.total_orders}</td>
                  <td className="p-3">₦{Number(c.total_spent).toLocaleString()}</td>
                  <td className="p-3 text-xs text-muted-foreground">{new Date(c.created_at).toLocaleDateString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}