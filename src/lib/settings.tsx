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

export type AboutFeature = { title: string; description: string };
export type AboutPageSettings = {
  headline: string;
  intro: string;
  stat_customers: string;
  stat_products: string;
  stat_categories: string;
  features: AboutFeature[];
};
export type ShippingPolicySettings = {
  lagos_delivery: string;
  nationwide_delivery: string;
  payment_methods: string[];
  warranty_text: string;
  bulk_note: string;
};
export type LegalTermsSettings = {
  terms_content: string;
  privacy_content: string;
  last_updated: string;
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
export const DEFAULT_ABOUT: AboutPageSettings = {
  headline: "Powering Nigeria's makers, one component at a time.",
  intro:
    "EmacJr Electronics is a Lagos-based supplier of original electronic components, lithium batteries, BMS protection boards, sensors, Arduino modules and DIY repair tools. We serve engineers, students, solar installers, e-bike builders and hobbyists across Nigeria — combining wholesale pricing with the personal touch of WhatsApp service.",
  stat_customers: "5,000+",
  stat_products: "231",
  stat_categories: "16",
  features: [
    { title: "Original, tested parts", description: "We source directly from verified suppliers and bench-test sensitive items before they ship." },
    { title: "Fast delivery", description: "24–48hr delivery in Lagos. 2–5 days nationwide via trusted dispatch partners." },
    { title: "Real technical support", description: "Chat directly with a technician on WhatsApp — get help choosing parts for your build." },
    { title: "Bulk-friendly", description: "Special pricing for installers, resellers and educational institutions." },
  ],
};
export const DEFAULT_SHIPPING: ShippingPolicySettings = {
  lagos_delivery: "24–48 hours",
  nationwide_delivery: "2–5 business days via GIG, FedEx or trusted dispatch riders",
  payment_methods: ["WhatsApp order + bank transfer", "Flutterwave (card/bank, test mode)"],
  warranty_text: "7 days replacement on most items, up to 30 days for selected modules. Check the product page for details.",
  bulk_note: "Special rates available for installers, resellers and schools — message us on WhatsApp with your list.",
};
export const DEFAULT_LEGAL: LegalTermsSettings = {
  terms_content:
    "By ordering from TechPriority Solutions / EmacJr Electronics, you agree to the following: all sales are subject to product availability; prices are subject to change without notice; items are inspected before dispatch but buyers should verify compatibility before use, especially for sensitive electronic components.",
  privacy_content:
    "We collect only the information needed to fulfil your order (name, phone, delivery address). We do not sell customer data to third parties. Order history is retained for warranty and support purposes.",
  last_updated: "2026-07-30",
};

type SettingsMap = {
  branding: BrandingSettings;
  contact: ContactSettings;
  homepage: HomepageSettings;
  about_page: AboutPageSettings;
  shipping_policy: ShippingPolicySettings;
  legal_terms: LegalTermsSettings;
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
    about: { ...DEFAULT_ABOUT, ...(cache.about_page ?? {}) },
    shipping: { ...DEFAULT_SHIPPING, ...(cache.shipping_policy ?? {}) },
    legal: { ...DEFAULT_LEGAL, ...(cache.legal_terms ?? {}) },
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