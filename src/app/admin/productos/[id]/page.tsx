import { notFound } from "next/navigation";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createClient } from "@/lib/supabase/server";
import NotConfiguredNotice from "@/components/admin/NotConfiguredNotice";
import ProductForm from "@/components/admin/ProductForm";
import type { Category, Product } from "@/lib/types";

export default async function EditProductPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  if (!isSupabaseConfigured) {
    return (
      <div>
        <h1 className="mb-6 font-display text-2xl text-ink">Editar producto</h1>
        <NotConfiguredNotice />
      </div>
    );
  }

  const { id } = await params;
  const supabase = await createClient();
  const [{ data: product }, { data: categories }] = await Promise.all([
    supabase.from("products").select("*").eq("id", id).maybeSingle(),
    supabase.from("categories").select("*").order("sort_order", { ascending: true }),
  ]);

  if (!product) notFound();

  return (
    <div>
      <h1 className="mb-6 font-display text-2xl text-ink">Editar producto</h1>
      <ProductForm product={product as Product} categories={(categories as Category[]) ?? []} />
    </div>
  );
}
