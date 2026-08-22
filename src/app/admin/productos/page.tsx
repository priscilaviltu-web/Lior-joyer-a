import Link from "next/link";
import { PlusCircle } from "lucide-react";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createClient } from "@/lib/supabase/server";
import NotConfiguredNotice from "@/components/admin/NotConfiguredNotice";
import ProductsTable from "@/components/admin/ProductsTable";
import type { Product, Category } from "@/lib/types";

export default async function AdminProductsPage() {
  if (!isSupabaseConfigured) {
    return (
      <div>
        <h1 className="mb-6 font-display text-2xl text-ink">Productos</h1>
        <NotConfiguredNotice />
      </div>
    );
  }

  const supabase = await createClient();
  const [{ data: products }, { data: categories }] = await Promise.all([
    supabase.from("products").select("*").order("sort_order", { ascending: true }),
    supabase.from("categories").select("*").order("sort_order", { ascending: true }),
  ]);

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <h1 className="font-display text-2xl text-ink">Productos</h1>
        <Link
          href="/admin/productos/nuevo"
          className="flex items-center gap-2 rounded-full bg-ink px-4 py-2.5 text-sm font-semibold text-ivory transition hover:bg-ink/90 active:scale-95"
        >
          <PlusCircle size={16} /> Nuevo producto
        </Link>
      </div>

      <ProductsTable
        products={(products as Product[]) ?? []}
        categories={(categories as Category[]) ?? []}
      />
    </div>
  );
}
