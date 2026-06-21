import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { uploadProductImage, uploadDatasheet } from "@/lib/storage";
import { toast } from "sonner";
import { ArrowLeft, Trash2, Plus, FileText, Star, X } from "lucide-react";

export const Route = createFileRoute("/_authenticated/admin/products/$id")({
  component: ProductEditor,
});

function ProductEditor() {
  const { id } = Route.useParams();
  const nav = useNavigate();
  const [p, setP] = useState<any>(null);
  const [cats, setCats] = useState<any[]>([]);
  const [images, setImages] = useState<any[]>([]);
  const [variations, setVariations] = useState<any[]>([]);
  const [related, setRelated] = useState<any[]>([]);
  const [allProducts, setAllProducts] = useState<any[]>([]);
  const [saving, setSaving] = useState(false);

  async function reload() {
    const [{ data: prod }, { data: c }, { data: imgs }, { data: vars }, { data: rels }, { data: ap }] = await Promise.all([
      supabase.from("products").select("*").eq("id", id).single(),
      supabase.from("categories").select("*").order("name"),
      supabase.from("product_images").select("*").eq("product_id", id).order("sort_order"),
      supabase.from("product_variations").select("*").eq("product_id", id).order("sort_order"),
      supabase.from("product_related").select("related_id, products!product_related_related_id_fkey(id, title, primary_image)").eq("product_id", id),
      supabase.from("products").select("id, title").neq("id", id).order("title").limit(500),
    ]);
    setP(prod);
    setCats(c ?? []);
    setImages(imgs ?? []);
    setVariations(vars ?? []);
    setRelated((rels ?? []).map((r: any) => r.products));
    setAllProducts(ap ?? []);
  }
  useEffect(() => { reload(); }, [id]);

  if (!p) return <p className="text-sm text-muted-foreground">Loading…</p>;

  async function save() {
    setSaving(true);
    const { error } = await supabase.from("products").update({
      title: p.title, slug: p.slug, description: p.description,
      price: p.price, compare_at_price: p.compare_at_price,
      condition: p.condition, location: p.location,
      category_id: p.category_id, status: p.status, stock: p.stock,
      featured: p.featured, primary_image: p.primary_image, datasheet_url: p.datasheet_url,
    }).eq("id", id);
    setSaving(false);
    if (error) return toast.error(error.message);
    toast.success("Saved");
  }

  async function del() {
    if (!confirm("Delete this product?")) return;
    const { error } = await supabase.from("products").delete().eq("id", id);
    if (error) return toast.error(error.message);
    toast.success("Deleted");
    nav({ to: "/admin/products" });
  }

  async function onUploadImage(e: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(e.target.files ?? []);
    for (const f of files) {
      try {
        const url = await uploadProductImage(f);
        await supabase.from("product_images").insert({ product_id: id, url, sort_order: images.length });
        if (!p.primary_image) {
          await supabase.from("products").update({ primary_image: url }).eq("id", id);
        }
      } catch (err: any) { toast.error(err.message); }
    }
    reload();
  }

  async function setPrimary(url: string) {
    await supabase.from("products").update({ primary_image: url }).eq("id", id);
    reload();
  }
  async function deleteImg(imgId: string) {
    await supabase.from("product_images").delete().eq("id", imgId);
    reload();
  }

  async function onUploadDatasheet(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0]; if (!f) return;
    try {
      const url = await uploadDatasheet(f);
      await supabase.from("products").update({ datasheet_url: url }).eq("id", id);
      toast.success("Datasheet uploaded");
      reload();
    } catch (err: any) { toast.error(err.message); }
  }

  async function addVariation() {
    await supabase.from("product_variations").insert({ product_id: id, name: "New variation", price: p.price, stock: 0, sort_order: variations.length });
    reload();
  }
  async function updateVariation(vid: string, patch: any) {
    await supabase.from("product_variations").update(patch).eq("id", vid);
  }
  async function delVariation(vid: string) {
    await supabase.from("product_variations").delete().eq("id", vid);
    reload();
  }

  async function addRelated(rid: string) {
    await supabase.from("product_related").insert({ product_id: id, related_id: rid });
    reload();
  }
  async function delRelated(rid: string) {
    await supabase.from("product_related").delete().eq("product_id", id).eq("related_id", rid);
    reload();
  }

  return (
    <div className="space-y-6 max-w-5xl">
      <Link to="/admin/products" className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"><ArrowLeft className="h-4 w-4" /> All products</Link>
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-extrabold">Edit product</h1>
        <div className="flex gap-2">
          <Button variant="outline" onClick={del}><Trash2 className="mr-2 h-4 w-4" /> Delete</Button>
          <Button onClick={save} disabled={saving}>{saving ? "Saving…" : "Save"}</Button>
        </div>
      </div>

      <section className="rounded-2xl border bg-card p-5 space-y-4">
        <h2 className="font-bold">Details</h2>
        <div><Label>Title</Label><Input value={p.title} onChange={(e) => setP({ ...p, title: e.target.value })} /></div>
        <div><Label>Slug</Label><Input value={p.slug} onChange={(e) => setP({ ...p, slug: e.target.value })} /></div>
        <div><Label>Description</Label><Textarea rows={5} value={p.description ?? ""} onChange={(e) => setP({ ...p, description: e.target.value })} /></div>
        <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
          <div><Label>Price (₦)</Label><Input type="number" value={p.price} onChange={(e) => setP({ ...p, price: Number(e.target.value) })} /></div>
          <div><Label>Compare at</Label><Input type="number" value={p.compare_at_price ?? ""} onChange={(e) => setP({ ...p, compare_at_price: e.target.value ? Number(e.target.value) : null })} /></div>
          <div><Label>Stock</Label><Input type="number" value={p.stock} onChange={(e) => setP({ ...p, stock: Number(e.target.value) })} /></div>
          <div><Label>Status</Label>
            <select className="h-9 w-full rounded-md border px-3 text-sm" value={p.status} onChange={(e) => setP({ ...p, status: e.target.value })}>
              <option value="active">Active</option><option value="draft">Draft</option><option value="archived">Archived</option>
            </select>
          </div>
          <div><Label>Condition</Label><Input value={p.condition ?? ""} onChange={(e) => setP({ ...p, condition: e.target.value })} /></div>
          <div><Label>Location</Label><Input value={p.location ?? ""} onChange={(e) => setP({ ...p, location: e.target.value })} /></div>
          <div><Label>Category</Label>
            <select className="h-9 w-full rounded-md border px-3 text-sm" value={p.category_id ?? ""} onChange={(e) => setP({ ...p, category_id: e.target.value || null })}>
              <option value="">—</option>
              {cats.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </div>
          <div className="flex items-center gap-2 pt-6"><input type="checkbox" checked={p.featured} onChange={(e) => setP({ ...p, featured: e.target.checked })} /><Label>Featured</Label></div>
        </div>
      </section>

      <section className="rounded-2xl border bg-card p-5 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-bold">Images</h2>
          <label className="cursor-pointer rounded-md bg-primary px-3 py-1.5 text-xs font-bold text-primary-foreground">
            <input type="file" accept="image/*" multiple className="hidden" onChange={onUploadImage} /> Upload
          </label>
        </div>
        <div className="grid grid-cols-3 gap-3 md:grid-cols-6">
          {images.map((img) => (
            <div key={img.id} className="group relative aspect-square overflow-hidden rounded-lg border">
              <img src={img.url} className="h-full w-full object-cover" alt="" />
              <div className="absolute inset-0 flex items-end justify-between bg-black/0 p-1 opacity-0 transition group-hover:bg-black/40 group-hover:opacity-100">
                <button onClick={() => setPrimary(img.url)} title="Set as primary" className="rounded bg-white/90 p-1"><Star className={`h-3 w-3 ${p.primary_image === img.url ? "fill-current" : ""}`} /></button>
                <button onClick={() => deleteImg(img.id)} className="rounded bg-white/90 p-1"><X className="h-3 w-3" /></button>
              </div>
              {p.primary_image === img.url && <span className="absolute left-1 top-1 rounded bg-primary px-1.5 py-0.5 text-[10px] font-bold text-primary-foreground">PRIMARY</span>}
            </div>
          ))}
        </div>
      </section>

      <section className="rounded-2xl border bg-card p-5 space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="font-bold">Datasheet (PDF)</h2>
          <label className="cursor-pointer rounded-md bg-primary px-3 py-1.5 text-xs font-bold text-primary-foreground">
            <input type="file" accept="application/pdf" className="hidden" onChange={onUploadDatasheet} /> Upload PDF
          </label>
        </div>
        {p.datasheet_url ? <a href={p.datasheet_url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 text-sm text-primary hover:underline"><FileText className="h-4 w-4" /> View datasheet</a> : <p className="text-sm text-muted-foreground">No datasheet uploaded.</p>}
      </section>

      <section className="rounded-2xl border bg-card p-5 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-bold">Variations</h2>
          <Button size="sm" onClick={addVariation}><Plus className="mr-1 h-3 w-3" /> Add</Button>
        </div>
        {variations.length === 0 ? <p className="text-sm text-muted-foreground">No variations.</p> : (
          <table className="w-full text-sm">
            <thead className="text-left text-xs text-muted-foreground"><tr><th className="p-2">Name</th><th className="p-2">SKU</th><th className="p-2">Price</th><th className="p-2">Stock</th><th></th></tr></thead>
            <tbody>
              {variations.map((v) => (
                <tr key={v.id} className="border-t">
                  <td className="p-2"><Input defaultValue={v.name} onBlur={(e) => updateVariation(v.id, { name: e.target.value })} /></td>
                  <td className="p-2"><Input defaultValue={v.sku ?? ""} onBlur={(e) => updateVariation(v.id, { sku: e.target.value })} /></td>
                  <td className="p-2"><Input type="number" defaultValue={v.price ?? ""} onBlur={(e) => updateVariation(v.id, { price: Number(e.target.value) })} /></td>
                  <td className="p-2"><Input type="number" defaultValue={v.stock} onBlur={(e) => updateVariation(v.id, { stock: Number(e.target.value) })} /></td>
                  <td className="p-2"><Button size="sm" variant="ghost" onClick={() => delVariation(v.id)}><Trash2 className="h-3 w-3" /></Button></td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>

      <section className="rounded-2xl border bg-card p-5 space-y-3">
        <h2 className="font-bold">Related products</h2>
        <div className="flex flex-wrap gap-2">
          {related.map((r: any) => (
            <span key={r.id} className="inline-flex items-center gap-1.5 rounded-full bg-muted px-3 py-1 text-xs">
              {r.title} <button onClick={() => delRelated(r.id)}><X className="h-3 w-3" /></button>
            </span>
          ))}
        </div>
        <select className="h-9 w-full max-w-md rounded-md border px-3 text-sm" onChange={(e) => { if (e.target.value) { addRelated(e.target.value); e.target.value = ""; } }}>
          <option value="">+ Add related product…</option>
          {allProducts.filter((ap) => !related.find((r: any) => r.id === ap.id)).map((ap) => <option key={ap.id} value={ap.id}>{ap.title}</option>)}
        </select>
      </section>
    </div>
  );
}