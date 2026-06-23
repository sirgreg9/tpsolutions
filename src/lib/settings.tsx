import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";

export type BrandingSettings = {
  site_name: string;
  tagline: string;
  partner_note: string;
};
export type ContactSettings = {
  whatsapp: string;
  phone: string;
  email: string;
  address: string;
  hours: string;
};
export type HomepageCollection = { title: string; description: string; category_slug: string; image_url?: string };
export type HomepageSettings = {
  bestseller_ids: number[];
  collections: HomepageCollection[];
  hero_images: string[];
};

export const DEFAULT_BRANDING: BrandingSettings = {
  site_name: "TechPriority Solutions",
  tagline: "Serving Lagos engineers since 2024",
  partner_note: "in partnership with Emacjr Electronic",
};
export const DEFAULT_CONTACT: ContactSettings = {
  whatsapp: "2349134289941",
  phone: "09034289941",
  email: "techpriority.com.ng@gmail.com",
  address: "131 Agege Motor Road, Idi-Oro Mushin, Lagos, NG",
  hours: "Mon–Sat · 10am – 6pm",
};
export const DEFAULT_HOMEPAGE: HomepageSettings = {
  bestseller_ids: [],
  collections: [],
  hero_images: [],
};

type SettingsMap = {
  branding: BrandingSettings;
  contact: ContactSettings;
  homepage: HomepageSettings;
};

let cache: Partial<SettingsMap> = {};
const listeners = new Set<() => void>();

async function loadAll() {
  const { data } = await supabase.from("site_settings").select("key,value");
  const next: Partial<SettingsMap> = {};
  for (const row of data ?? []) {
    (next as Record<string, unknown>)[row.key] = row.value;
  }
  cache = next;
  listeners.forEach((l) => l());
}

let loaded = false;
function ensureLoaded() {
  if (loaded) return;
  loaded = true;
  loadAll();
}

export function useSettings() {
  const [, setTick] = useState(0);
  useEffect(() => {
    ensureLoaded();
    const l = () => setTick((n) => n + 1);
    listeners.add(l);
    return () => {
      listeners.delete(l);
    };
  }, []);
  return {
    branding: { ...DEFAULT_BRANDING, ...(cache.branding ?? {}) },
    contact: { ...DEFAULT_CONTACT, ...(cache.contact ?? {}) },
    homepage: { ...DEFAULT_HOMEPAGE, ...(cache.homepage ?? {}) },
    refresh: loadAll,
  };
}

export async function saveSetting<K extends keyof SettingsMap>(key: K, value: SettingsMap[K]) {
  const { error } = await supabase
    .from("site_settings")
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    .upsert({ key, value: value as any }, { onConflict: "key" });
  if (error) throw error;
  await loadAll();
}