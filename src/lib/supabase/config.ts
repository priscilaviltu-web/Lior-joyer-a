export const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
export const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

/**
 * Whether Supabase has been wired up yet. Until the owner creates a free
 * Supabase project and fills these in, the site runs entirely on the local
 * seed data in `src/data/seed-data.ts` (see src/lib/data.ts) so the storefront
 * always works, but the admin panel can't persist changes.
 */
export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseAnonKey);
