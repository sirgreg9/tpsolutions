import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { MessageCircle } from "lucide-react";

export const Route = createFileRoute("/_authenticated/admin/inquiries")({
  component: InquiriesAdmin,
});

function InquiriesAdmin() {
  const [items, setItems] = useState<any[]>([]);
  const [filter, setFilter] = useState<string>("all");

  async function load() {
    const { data } = await supabase.from("inquiries").select("*").order("created_at", { ascending: false });
    setItems(data ?? []);
  }
  useEffect(() => { load(); }, []);

  async function setStatus(id: string, status: string) {
    const { error } = await supabase.from("inquiries").update({ status }).eq("id", id);
    if (error) return toast.error(error.message);
    load();
  }

  const filtered = filter === "all" ? items : items.filter((i) => i.type === filter);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div><h1 className="text-2xl font-extrabold">Inquiries</h1><p className="text-sm text-muted-foreground">{items.length} total</p></div>
        <select value={filter} onChange={(e) => setFilter(e.target.value)} className="rounded-md border px-3 py-1.5 text-sm">
          <option value="all">All types</option><option value="bulk">Bulk orders</option><option value="service">Services</option><option value="contact">Contact</option>
        </select>
      </div>
      <div className="grid gap-3">
        {filtered.length === 0 ? <p className="rounded-2xl border bg-card p-6 text-sm text-muted-foreground">No inquiries yet.</p> : filtered.map((q) => (
          <div key={q.id} className="rounded-2xl border bg-card p-4">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="font-bold">{q.full_name} {q.business && <span className="font-normal text-muted-foreground">— {q.business}</span>}</p>
                <p className="text-xs text-muted-foreground">{q.type} · {new Date(q.created_at).toLocaleString()}</p>
              </div>
              <div className="flex gap-2">
                <select value={q.status} onChange={(e) => setStatus(q.id, e.target.value)} className="rounded border px-2 py-1 text-xs">
                  <option value="new">New</option><option value="contacted">Contacted</option><option value="closed">Closed</option>
                </select>
                <a href={`https://wa.me/${(q.phone ?? "").replace(/\D/g, "")}`} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 rounded bg-[var(--whatsapp)] px-3 py-1 text-xs font-bold text-white"><MessageCircle className="h-3 w-3" /> Reply</a>
              </div>
            </div>
            <div className="mt-3 grid gap-2 text-sm md:grid-cols-2">
              <p><span className="text-muted-foreground">Phone:</span> {q.phone}</p>
              {q.email && <p><span className="text-muted-foreground">Email:</span> {q.email}</p>}
              {q.product && <p><span className="text-muted-foreground">Product:</span> {q.product}</p>}
              {q.quantity && <p><span className="text-muted-foreground">Qty:</span> {q.quantity}</p>}
            </div>
            {q.message && <p className="mt-3 rounded bg-muted/40 p-3 text-sm whitespace-pre-wrap">{q.message}</p>}
          </div>
        ))}
      </div>
    </div>
  );
}