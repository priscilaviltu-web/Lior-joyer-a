"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Search, Pencil, Trash2, Eye, EyeOff } from "lucide-react";
import { useRouter } from "next/navigation";
import type { Product, Category } from "@/lib/types";
import { createClient } from "@/lib/supabase/client";
import { formatPrice } from "@/lib/format";
import ProductImage from "@/components/product/ProductImage";
import { useToast } from "@/components/ui/Toast";

export default function ProductsTable({
  products,
  categories,
}: {
  products: Product[];
  categories: Category[];
}) {
  const [query, setQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const router = useRouter();
  const showToast = useToast();

  const filtered = useMemo(() => {
    return products.filter((p) => {
      const matchesQuery = p.name.toLowerCase().includes(query.toLowerCase());
      const matchesCategory = categoryFilter === "all" || p.category === categoryFilter;
      return matchesQuery && matchesCategory;
    });
  }, [products, query, categoryFilter]);

  async function toggleActive(product: Product) {
    const supabase = createClient();
    const { error } = await supabase
      .from("products")
      .update({ active: !product.active })
      .eq("id", product.id);
    if (error) {
      showToast("No se pudo actualizar el producto.");
      return;
    }
    router.refresh();
  }

  async function handleDelete(product: Product) {
    if (!confirm(`¿Eliminar "${product.name}"? Esta acción no se puede deshacer.`)) return;
    const supabase = createClient();
    const { error } = await supabase.from("products").delete().eq("id", product.id);
    if (error) {
      showToast("No se pudo eliminar el producto.");
      return;
    }
    showToast("Producto eliminado");
    router.refresh();
  }

  return (
    <div>
      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search size={16} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-soft" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Buscar producto..."
            className="w-full rounded-full border border-line bg-white py-2.5 pl-10 pr-4 text-sm outline-none focus:border-gold"
          />
        </div>
        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          className="rounded-full border border-line bg-white px-4 py-2.5 text-sm outline-none focus:border-gold"
        >
          <option value="all">Todas las categorías</option>
          {categories.map((c) => (
            <option key={c.id} value={c.slug}>
              {c.name}
            </option>
          ))}
        </select>
      </div>

      <div className="overflow-hidden rounded-2xl border border-line bg-white">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-line bg-ivory-soft text-left text-xs uppercase tracking-wide text-ink-soft">
              <th className="px-4 py-3 font-medium">Producto</th>
              <th className="px-4 py-3 font-medium">Categoría</th>
              <th className="px-4 py-3 font-medium">Precio</th>
              <th className="px-4 py-3 font-medium">Stock</th>
              <th className="px-4 py-3 font-medium">Estado</th>
              <th className="px-4 py-3 font-medium text-right">Acciones</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {filtered.map((product) => (
              <tr key={product.id} className="transition hover:bg-ivory-soft/60">
                <td className="px-4 py-3">
                  <div className="flex items-center gap-3">
                    <ProductImage
                      src={product.images[0]}
                      name={product.name}
                      className="h-10 w-10 shrink-0 rounded-lg"
                    />
                    <span className="capitalize text-ink">{product.name.toLowerCase()}</span>
                  </div>
                </td>
                <td className="px-4 py-3 capitalize text-ink-soft">{product.category}</td>
                <td className="px-4 py-3 text-ink">{formatPrice(product.price)}</td>
                <td className="px-4 py-3">
                  {product.stock_quantity != null ? (
                    <span className={product.stock_quantity === 0 ? "text-terracotta" : "text-ink"}>
                      {product.stock_quantity} und.
                    </span>
                  ) : (
                    <span className="text-ink-soft">
                      {product.in_stock ? "Sin trackear" : "Agotado"}
                    </span>
                  )}
                </td>
                <td className="px-4 py-3">
                  <button
                    onClick={() => toggleActive(product)}
                    className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ${
                      product.active
                        ? "bg-green-50 text-green-700"
                        : "bg-neutral-100 text-neutral-500"
                    }`}
                  >
                    {product.active ? <Eye size={12} /> : <EyeOff size={12} />}
                    {product.active ? "Visible" : "Oculto"}
                  </button>
                </td>
                <td className="px-4 py-3">
                  <div className="flex items-center justify-end gap-1">
                    <Link
                      href={`/admin/productos/${product.id}`}
                      className="flex h-8 w-8 items-center justify-center rounded-lg text-ink-soft transition hover:bg-blush hover:text-ink"
                    >
                      <Pencil size={15} />
                    </Link>
                    <button
                      onClick={() => handleDelete(product)}
                      className="flex h-8 w-8 items-center justify-center rounded-lg text-terracotta transition hover:bg-blush"
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
            {filtered.length === 0 && (
              <tr>
                <td colSpan={6} className="px-4 py-10 text-center text-ink-soft">
                  No hay productos que coincidan.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
