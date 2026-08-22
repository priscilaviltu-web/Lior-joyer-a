"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Plus, Trash2, Loader2 } from "lucide-react";
import type { Category } from "@/lib/types";
import { createClient } from "@/lib/supabase/client";
import { slugify } from "@/lib/slug";
import { useToast } from "@/components/ui/Toast";

export default function CategoriesManager({ categories }: { categories: Category[] }) {
  const [name, setName] = useState("");
  const [saving, setSaving] = useState(false);
  const router = useRouter();
  const showToast = useToast();

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) return;
    setSaving(true);
    const supabase = createClient();
    const { error } = await supabase.from("categories").insert({
      name: name.trim(),
      slug: slugify(name),
      sort_order: categories.length,
    });
    setSaving(false);
    if (error) {
      showToast("No se pudo crear la categoría.");
      return;
    }
    setName("");
    showToast("Categoría creada");
    router.refresh();
  }

  async function handleDelete(category: Category) {
    if (
      !confirm(
        `¿Eliminar "${category.name}"? Los productos de esta categoría no se borrarán, pero quedarán sin categoría.`
      )
    )
      return;
    const supabase = createClient();
    const { error } = await supabase.from("categories").delete().eq("id", category.id);
    if (error) {
      showToast("No se pudo eliminar la categoría.");
      return;
    }
    showToast("Categoría eliminada");
    router.refresh();
  }

  return (
    <div>
      <form onSubmit={handleAdd} className="mb-6 flex gap-2">
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Nombre de la nueva categoría"
          className="flex-1 rounded-full border border-line bg-white px-4 py-2.5 text-sm outline-none focus:border-gold"
        />
        <button
          type="submit"
          disabled={saving}
          className="flex items-center gap-1.5 rounded-full bg-ink px-4 py-2.5 text-sm font-semibold text-ivory transition hover:bg-ink/90 active:scale-95 disabled:opacity-60"
        >
          {saving ? <Loader2 size={15} className="animate-spin" /> : <Plus size={15} />}
          Agregar
        </button>
      </form>

      <div className="overflow-hidden rounded-2xl border border-line bg-white">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-line bg-ivory-soft text-left text-xs uppercase tracking-wide text-ink-soft">
              <th className="px-4 py-3 font-medium">Nombre</th>
              <th className="px-4 py-3 font-medium">Slug</th>
              <th className="px-4 py-3 font-medium text-right">Acciones</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {categories.map((c) => (
              <tr key={c.id}>
                <td className="px-4 py-3 text-ink">{c.name}</td>
                <td className="px-4 py-3 text-ink-soft">/{c.slug}</td>
                <td className="px-4 py-3 text-right">
                  <button
                    onClick={() => handleDelete(c)}
                    className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-terracotta transition hover:bg-blush"
                  >
                    <Trash2 size={15} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
