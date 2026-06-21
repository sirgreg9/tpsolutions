import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

export const Route = createFileRoute("/_authenticated/admin/orders")({
  component: OrdersAdmin,
});

function OrdersAdmin() {
  const [orders, setOrders] = useState<any[]>([]);
  const [open, setOpen] = useState<string | null>(null);
  const [items, setItems] = useState<Record<string, any[]>>({});

  async function load() {
    const { data } = await supabase.from("orders").select("*, customers(full_name, phone, email)").order("created_at", { ascending: false }).limit(200);
    setOrders(data ?? []);
  }
  useEffect(() => { load(); }, []);

  async function toggle(id: string) {
    if (open === id) return setOpen(null);
    setOpen(id);
    if (!items[id]) {
      const { data } = await supabase.from("order_items").select("*").eq("order_id", id);
      setItems((s) => ({ ...s, [id]: data ?? [] }));
    }
  }

  async function setStatus(id: string, status: string) {
    const { error } = await supabase.from("orders").update({ status }).eq("id", id);
    if (error) return toast.error(error.message);
    toast.success("Updated");
    load();
  }

  return (
    <div className="space-y-4">
      <div><h1 className="text-2xl font-extrabold">Orders</h1><p className="text-sm text-muted-foreground">{orders.length} total</p></div>
      <div className="overflow-hidden rounded-2xl border bg-card">
        {orders.length === 0 ? <p className="p-6 text-sm text-muted-foreground">No orders logged yet. Orders are recorded automatically when customers check out via WhatsApp.</p> : (
          <table className="w-full text-sm">
            <thead className="border-b bg-muted/40 text-left text-xs uppercase text-muted-foreground"><tr><th className="p-3">Order #</th><th className="p-3">Customer</th><th className="p-3">Total</th><th className="p-3">Status</th><th className="p-3">Date</th></tr></thead>
            <tbody>
              {orders.map((o) => (
                <>
                  <tr key={o.id} className="cursor-pointer border-b hover:bg-muted/30" onClick={() => toggle(o.id)}>
                    <td className="p-3 font-mono text-xs">{o.order_number}</td>
                    <td className="p-3">{o.customers?.full_name ?? "Guest"}<br /><span className="text-xs text-muted-foreground">{o.customers?.phone}</span></td>
                    <td className="p-3 font-bold">₦{Number(o.total).toLocaleString()}</td>
                    <td className="p-3">
                      <select onClick={(e) => e.stopPropagation()} value={o.status} onChange={(e) => setStatus(o.id, e.target.value)} className="rounded border px-2 py-1 text-xs">
                        <option value="whatsapp_sent">WhatsApp sent</option>
                        <option value="confirmed">Confirmed</option>
                        <option value="paid">Paid</option>
                        <option value="shipped">Shipped</option>
                        <option value="delivered">Delivered</option>
                        <option value="cancelled">Cancelled</option>
                      </select>
                    </td>
                    <td className="p-3 text-xs text-muted-foreground">{new Date(o.created_at).toLocaleString()}</td>
                  </tr>
                  {open === o.id && (
                    <tr className="bg-muted/20"><td colSpan={5} className="p-4">
                      <ul className="space-y-1 text-sm">
                        {(items[o.id] ?? []).map((it) => (
                          <li key={it.id} className="flex justify-between border-b py-1"><span>{it.title} × {it.quantity}</span><span>₦{Number(it.subtotal).toLocaleString()}</span></li>
                        ))}
                      </ul>
                    </td></tr>
                  )}
                </>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}