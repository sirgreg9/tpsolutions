import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Plus, Search, Pencil } from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/_authenticated/admin/products")({
  component: ProductsAdmin,
});

function ProductsAdmin() {
  const nav = useNavigate();
  const [items, setItems] = useState<any[]>([]);
  const [q, setQ] = useState("");
  const [loading, setLoading] = useState(true);

  async function load() {
    setLoading(true);
    const { data } = await supabase
      .from("products")
      .select("id, title, slug, price, status, primary_image, stock, categories(name)")
      .order("updated_at", { ascending: false })
      .limit(200);
    setItems(data ?? []);
    setLoading(false);
  }
  useEffect(() => { load(); }, []);

  async function newProduct() {
    const slug = `new-product-${Date.now()}`;
    const { data, error } = await supabase
      .from("products")
      .insert({ title: "Untitled product", slug, price: 0, status: "draft" })
      .select()
      .single();
    if (error) return toast.error(error.message);
    nav({ to: "/admin/products/$id" as never, params: { id: data.id } as never });
  }

  const filtered = items.filter((p) => p.title.toLowerCase().includes(q.toLowerCase()));

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold">Products</h1>
          <p className="text-sm text-muted-foreground">{items.length} in database</p>
        </div>
        <Button onClick={newProduct}><Plus className="mr-2 h-4 w-4" /> New product</Button>
      </div>
      <div className="relative max-w-md">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input placeholder="Search products" value={q} onChange={(e) => setQ(e.target.value)} className="pl-9" />
      </div>
      <div className="overflow-hidden rounded-2xl border bg-card">
        {loading ? <p className="p-6 text-sm text-muted-foreground">Loading…</p> :
          filtered.length === 0 ? <p className="p-6 text-sm text-muted-foreground">No products. Click "New product" to add one.</p> : (
          <table className="w-full text-sm">
            <thead className="border-b bg-muted/40 text-left text-xs uppercase text-muted-foreground">
              <tr><th className="p-3">Product</th><th className="p-3">Category</th><th className="p-3">Price</th><th className="p-3">Stock</th><th className="p-3">Status</th><th></th></tr>
            </thead>
            <tbody>
              {filtered.map((p) => (
                <tr key={p.id} className="border-b hover:bg-muted/30">
                  <td className="p-3">
                    <div className="flex items-center gap-3">
                      {p.primary_image ? <img src={p.primary_image} className="h-10 w-10 rounded object-cover" alt="" /> : <div className="h-10 w-10 rounded bg-muted" />}
                      <span className="font-medium">{p.title}</span>
                    </div>
                  </td>
                  <td className="p-3 text-muted-foreground">{p.categories?.name ?? "—"}</td>
                  <td className="p-3">₦{Number(p.price).toLocaleString()}</td>
                  <td className="p-3">{p.stock}</td>
                  <td className="p-3"><span className={`rounded-full px-2 py-0.5 text-xs ${p.status === "active" ? "bg-accent/20 text-accent-foreground" : "bg-muted"}`}>{p.status}</span></td>
                  <td className="p-3"><Link to={"/admin/products/$id" as never} params={{ id: p.id } as never} className="inline-flex items-center gap-1 text-primary hover:underline"><Pencil className="h-3.5 w-3.5" /> Edit</Link></td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}