import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createPublicClient } from "@/lib/supabase/public";
import {
  seedCategories,
  seedProducts,
  seedFaqs,
  seedSiteSettings,
  seedShippingZones,
} from "@/data/seed-data";
import type { Category, Product, Faq, SiteSettings, ShippingZone } from "@/lib/types";

/**
 * Single entry point for reading storefront content. Reads from Supabase once
 * it's configured (NEXT_PUBLIC_SUPABASE_URL / NEXT_PUBLIC_SUPABASE_ANON_KEY);
 * otherwise falls back to the bundled seed data so the site always renders.
 */

export async function getCategories(): Promise<Category[]> {
  if (!isSupabaseConfigured) {
    return [...seedCategories].sort((a, b) => a.sort_order - b.sort_order);
  }
  const supabase = createPublicClient();
  const { data, error } = await supabase
    .from("categories")
    .select("*")
    .order("sort_order", { ascending: true });
  if (error) throw error;
  return data as Category[];
}

export async function getProducts(options?: {
  categorySlug?: string;
  onlyActive?: boolean;
}): Promise<Product[]> {
  const onlyActive = options?.onlyActive ?? true;

  if (!isSupabaseConfigured) {
    let items = [...seedProducts];
    if (options?.categorySlug) {
      items = items.filter((p) => p.category === options.categorySlug);
    }
    if (onlyActive) {
      items = items.filter((p) => p.active);
    }
    return items.sort((a, b) => a.sort_order - b.sort_order);
  }

  const supabase = createPublicClient();
  let query = supabase.from("products").select("*").order("sort_order", { ascending: true });
  if (options?.categorySlug) {
    query = query.eq("category", options.categorySlug);
  }
  if (onlyActive) {
    query = query.eq("active", true);
  }
  const { data, error } = await query;
  if (error) throw error;
  return data as Product[];
}

export async function getProductBySlug(slug: string): Promise<Product | null> {
  if (!isSupabaseConfigured) {
    return seedProducts.find((p) => p.slug === slug) ?? null;
  }
  const supabase = createPublicClient();
  const { data, error } = await supabase
    .from("products")
    .select("*")
    .eq("slug", slug)
    .maybeSingle();
  if (error) throw error;
  return data as Product | null;
}

export async function getFaqs(): Promise<Faq[]> {
  if (!isSupabaseConfigured) {
    return [...seedFaqs].sort((a, b) => a.sort_order - b.sort_order);
  }
  const supabase = createPublicClient();
  const { data, error } = await supabase
    .from("faqs")
    .select("*")
    .order("sort_order", { ascending: true });
  if (error) throw error;
  return data as Faq[];
}

export async function getShippingZones(): Promise<ShippingZone[]> {
  if (!isSupabaseConfigured) {
    return [...seedShippingZones]
      .filter((z) => z.active)
      .sort((a, b) => a.sort_order - b.sort_order);
  }
  const supabase = createPublicClient();
  const { data, error } = await supabase
    .from("shipping_zones")
    .select("*")
    .eq("active", true)
    .order("sort_order", { ascending: true });
  if (error) throw error;
  return data as ShippingZone[];
}

export async function getSiteSettings(): Promise<SiteSettings> {
  if (!isSupabaseConfigured) {
    return seedSiteSettings;
  }
  const supabase = createPublicClient();
  const { data, error } = await supabase
    .from("site_settings")
    .select("*")
    .eq("id", 1)
    .maybeSingle();
  if (error) throw error;
  return (data as SiteSettings) ?? seedSiteSettings;
}
