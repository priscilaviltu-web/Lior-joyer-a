import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createClient } from "@/lib/supabase/server";
import NotConfiguredNotice from "@/components/admin/NotConfiguredNotice";
import CategoriesManager from "@/components/admin/CategoriesManager";
import type { Category } from "@/lib/types";

export default async function AdminCategoriesPage() {
  if (!isSupabaseConfigured) {
    return (
      <div>
        <h1 className="mb-6 font-display text-2xl text-ink">Categorías</h1>
        <NotConfiguredNotice />
      </div>
    );
  }

  const supabase = await createClient();
  const { data: categories } = await supabase
    .from("categories")
    .select("*")
    .order("sort_order", { ascending: true });

  return (
    <div>
      <h1 className="mb-6 font-display text-2xl text-ink">Categorías</h1>
      <CategoriesManager categories={(categories as Category[]) ?? []} />
    </div>
  );
}
