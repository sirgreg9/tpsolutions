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
        <Field label="Featured bestseller product IDs (comma or space separated). Leave empty to auto-pick.">
          <Input value={v.bestseller_ids.join(", ")} onChange={(e) => setIds(e.target.value)} placeholder="e.g. 12, 87, 142" />
        </Field>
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