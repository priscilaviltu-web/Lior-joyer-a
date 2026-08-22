import { createClient } from "@supabase/supabase-js";
import { supabaseUrl, supabaseAnonKey } from "./config";

/**
 * Plain anon-key client for public reads (catalog, site settings, FAQs).
 * Not bound to request cookies, safe to use in Server Components and route handlers.
 */
export function createPublicClient() {
  if (!supabaseUrl || !supabaseAnonKey) {
    throw new Error("Supabase no está configurado.");
  }
  return createClient(supabaseUrl, supabaseAnonKey);
}
