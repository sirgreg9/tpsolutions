import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useSettings, saveSetting, type BrandingSettings, type ContactSettings, type HomepageSettings, type HomepageCollection } from "@/lib/settings";
import { useAuth } from "@/lib/auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Plus, Trash2, Save } from "lucide-react";
import { toast } from "sonner";
import { products as allProducts } from "@/lib/products";
import { formatNaira } from "@/lib/cart";

export const Route = createFileRoute("/_authenticated/admin/settings")({
  head: () => ({ meta: [{ title: "Site settings — Admin" }] }),
  component: SettingsPage,
});

function SettingsPage() {
  const { isAdmin } = useAuth();
  const { branding, contact, homepage, refresh } = useSettings();

  if (!isAdmin) {
    return <p className="text-sm text-muted-foreground">Only admins can edit site settings.</p>;
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-black tracking-tight">Site settings</h1>
        <p className="text-sm text-muted-foreground">Manage branding, contact details and homepage content without touching code.</p>
      </div>
      <BrandingCard initial={branding} onSaved={refresh} />
      <ContactCard initial={contact} onSaved={refresh} />
      <HomepageCard initial={homepage} onSaved={refresh} />
    </div>
  );
}

function Card({ title, description, children }: { title: string; description?: string; children: React.ReactNode }) {
  return (
    <section className="rounded-xl border bg-card p-5 shadow-sm">
      <header className="mb-4">
        <h2 className="text-lg font-bold">{title}</h2>
        {description && <p className="text-xs text-muted-foreground">{description}</p>}
      </header>
      {children}
    </section>
  );
}

function BrandingCard({ initial, onSaved }: { initial: BrandingSettings; onSaved: () => void }) {
  const [v, setV] = useState(initial);
  const [saving, setSaving] = useState(false);
  useEffect(() => setV(initial), [initial.site_name, initial.tagline, initial.partner_note]);
  const save = async () => {
    setSaving(true);
    try { await saveSetting("branding", v); toast.success("Branding saved"); onSaved(); }
    catch (e) { toast.error((e as Error).message); }
    finally { setSaving(false); }
  };
  return (
    <Card title="Branding" description="Shown in the header, footer and hero banner.">
      <div className="grid gap-4 md:grid-cols-2">
        <Field label="Site name"><Input value={v.site_name} onChange={(e) => setV({ ...v, site_name: e.target.value })} /></Field>
        <Field label="Hero tagline"><Input value={v.tagline} onChange={(e) => setV({ ...v, tagline: e.target.value })} /></Field>
        <Field label="Footer partnership note" className="md:col-span-2"><Input value={v.partner_note} onChange={(e) => setV({ ...v, partner_note: e.target.value })} /></Field>
      </div>
      <SaveBar saving={saving} onClick={save} />
    </Card>
  );
}

function ContactCard({ initial, onSaved }: { initial: ContactSettings; onSaved: () => void }) {
  const [v, setV] = useState(initial);
  const [saving, setSaving] = useState(false);
  useEffect(() => setV(initial), [initial.whatsapp, initial.phone, initial.email, initial.address, initial.hours]);
  const save = async () => {
    setSaving(true);
    try { await saveSetting("contact", v); toast.success("Contact info saved"); onSaved(); }
    catch (e) { toast.error((e as Error).message); }
    finally { setSaving(false); }
  };
  return (
    <Card title="Contact & store" description="Used across header, footer, contact page and WhatsApp links.">
      <div className="grid gap-4 md:grid-cols-2">
        <Field label="WhatsApp (digits only, with country code)"><Input value={v.whatsapp} onChange={(e) => setV({ ...v, whatsapp: e.target.value.replace(/\D/g, "") })} /></Field>
        <Field label="Phone"><Input value={v.phone} onChange={(e) => setV({ ...v, phone: e.target.value })} /></Field>
        <Field label="Email"><Input type="email" value={v.email} onChange={(e) => setV({ ...v, email: e.target.value })} /></Field>
        <Field label="Store hours"><Input value={v.hours} onChange={(e) => setV({ ...v, hours: e.target.value })} /></Field>
        <Field label="Store address" className="md:col-span-2"><Textarea rows={2} value={v.address} onChange={(e) => setV({ ...v, address: e.target.value })} /></Field>
      </div>
      <SaveBar saving={saving} onClick={save} />
    </Card>
  );
}

function HomepageCard({ initial, onSaved }: { initial: HomepageSettings; onSaved: () => void }) {
  const [v, setV] = useState(initial);
  const [saving, setSaving] = useState(false);
  useEffect(() => setV(initial), [initial]);
  const save = async () => {
    setSaving(true);
    try { await saveSetting("homepage", v); toast.success("Homepage saved"); onSaved(); }
    catch (e) { toast.error((e as Error).message); }
    finally { setSaving(false); }
  };

  const setIds = (s: string) =>
    setV({ ...v, bestseller_ids: s.split(/[,\s]+/).filter(Boolean).map((x) => Number(x)).filter((n) => Number.isFinite(n)) });
  const setHero = (s: string) =>
    setV({ ...v, hero_images: s.split(/\n+/).map((x) => x.trim()).filter(Boolean) });

  const addCollection = () =>
    setV({ ...v, collections: [...v.collections, { title: "", description: "", category_slug: "", image_url: "" }] });
  const updateCollection = (i: number, patch: Partial<HomepageCollection>) =>
    setV({ ...v, collections: v.collections.map((c, idx) => (idx === i ? { ...c, ...patch } : c)) });
  const removeCollection = (i: number) =>
    setV({ ...v, collections: v.collections.filter((_, idx) => idx !== i) });

  return (
    <Card title="Homepage" description="Featured bestsellers, collections and hero images on the homepage.">
      <div className="space-y-5">
        <div>
          <Label className="mb-1.5 block text-xs font-semibold">Featured bestsellers</Label>
          <p className="mb-2 text-xs text-muted-foreground">Pick up to 8 products to highlight on the homepage. Leave empty to auto-pick.</p>
          <FeaturedPicker ids={v.bestseller_ids} onChange={(ids) => setV({ ...v, bestseller_ids: ids })} />
          <details className="mt-2">
            <summary className="cursor-pointer text-xs text-muted-foreground">Or paste IDs manually</summary>
            <Input className="mt-2" value={v.bestseller_ids.join(", ")} onChange={(e) => setIds(e.target.value)} placeholder="e.g. 12, 87, 142" />
          </details>
        </div>
        <Field label="Hero collage image URLs (one per line)">
          <Textarea rows={4} value={v.hero_images.join("\n")} onChange={(e) => setHero(e.target.value)} placeholder="https://…" />
        </Field>
        <div>
          <div className="mb-2 flex items-center justify-between">
            <Label>Featured collections</Label>
            <Button type="button" size="sm" variant="outline" onClick={addCollection}><Plus className="mr-1 h-4 w-4" /> Add collection</Button>
          </div>
          <div className="space-y-3">
            {v.collections.length === 0 && <p className="text-xs text-muted-foreground">No custom collections — homepage uses defaults.</p>}
            {v.collections.map((c, i) => (
              <div key={i} className="grid gap-2 rounded-lg border p-3 md:grid-cols-4">
                <Input placeholder="Title" value={c.title} onChange={(e) => updateCollection(i, { title: e.target.value })} />
                <Input placeholder="Description" value={c.description} onChange={(e) => updateCollection(i, { description: e.target.value })} />
                <Input placeholder="Category slug" value={c.category_slug} onChange={(e) => updateCollection(i, { category_slug: e.target.value })} />
                <div className="flex gap-2">
                  <Input placeholder="Image URL (optional)" value={c.image_url ?? ""} onChange={(e) => updateCollection(i, { image_url: e.target.value })} />
                  <Button type="button" size="icon" variant="ghost" onClick={() => removeCollection(i)}><Trash2 className="h-4 w-4" /></Button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
      <SaveBar saving={saving} onClick={save} />
    </Card>
  );
}

function FeaturedPicker({ ids, onChange }: { ids: number[]; onChange: (ids: number[]) => void }) {
  const [q, setQ] = useState("");
  const selected = ids
    .map((id) => allProducts.find((p) => p.id === id))
    .filter(Boolean) as typeof allProducts;
  const results = q.trim()
    ? allProducts
        .filter((p) => !ids.includes(p.id))
        .filter((p) => p.title.toLowerCase().includes(q.toLowerCase()) || p.category.toLowerCase().includes(q.toLowerCase()))
        .slice(0, 8)
    : [];
  const add = (id: number) => { if (!ids.includes(id)) onChange([...ids, id]); setQ(""); };
  const remove = (id: number) => onChange(ids.filter((x) => x !== id));
  const move = (i: number, dir: -1 | 1) => {
    const j = i + dir;
    if (j < 0 || j >= ids.length) return;
    const next = [...ids];
    [next[i], next[j]] = [next[j], next[i]];
    onChange(next);
  };
  return (
    <div className="space-y-3">
      <div className="relative">
        <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search products to feature…" />
        {results.length > 0 && (
          <div className="absolute left-0 right-0 top-full z-10 mt-1 max-h-72 overflow-auto rounded-lg border bg-popover shadow-xl">
            {results.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => add(p.id)}
                className="flex w-full items-center gap-3 border-b px-3 py-2 text-left text-sm last:border-0 hover:bg-muted"
              >
                <img src={p.image} alt="" className="h-9 w-9 rounded object-cover" />
                <span className="flex-1 line-clamp-1">{p.title}</span>
                <span className="text-xs text-muted-foreground">{formatNaira(p.price)}</span>
              </button>
            ))}
          </div>
        )}
      </div>
      {selected.length === 0 ? (
        <p className="text-xs text-muted-foreground">No featured products yet.</p>
      ) : (
        <ul className="space-y-2">
          {selected.map((p, i) => (
            <li key={p.id} className="flex items-center gap-3 rounded-lg border bg-background p-2">
              <span className="grid h-6 w-6 place-items-center rounded bg-muted text-[11px] font-bold">{i + 1}</span>
              <img src={p.image} alt="" className="h-10 w-10 rounded object-cover" />
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium">{p.title}</p>
                <p className="text-xs text-muted-foreground">{formatNaira(p.price)} · #{p.id}</p>
              </div>
              <div className="flex gap-1">
                <Button type="button" size="sm" variant="ghost" onClick={() => move(i, -1)} disabled={i === 0}>↑</Button>
                <Button type="button" size="sm" variant="ghost" onClick={() => move(i, 1)} disabled={i === selected.length - 1}>↓</Button>
                <Button type="button" size="icon" variant="ghost" onClick={() => remove(p.id)}><Trash2 className="h-4 w-4" /></Button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function Field({ label, children, className }: { label: string; children: React.ReactNode; className?: string }) {
  return (
    <div className={className}>
      <Label className="mb-1.5 block text-xs font-semibold">{label}</Label>
      {children}
    </div>
  );
}

function SaveBar({ saving, onClick }: { saving: boolean; onClick: () => void }) {
  return (
    <div className="mt-5 flex justify-end">
      <Button onClick={onClick} disabled={saving}><Save className="mr-2 h-4 w-4" />{saving ? "Saving…" : "Save changes"}</Button>
    </div>
  );
}