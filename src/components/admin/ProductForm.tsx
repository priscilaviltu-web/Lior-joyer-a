"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { Loader2, Trash2, Upload, Plus, Eye, EyeOff } from "lucide-react";
import type { Category, Product, ProductOption } from "@/lib/types";
import { createClient } from "@/lib/supabase/client";
import { slugify } from "@/lib/slug";
import { useToast } from "@/components/ui/Toast";

function OptionListEditor({
  label,
  placeholder,
  options,
  onChange,
}: {
  label: string;
  placeholder: string;
  options: ProductOption[];
  onChange: (options: ProductOption[]) => void;
}) {
  const [draft, setDraft] = useState("");

  function addOption() {
    const value = draft.trim();
    if (!value || options.some((o) => o.label.toLowerCase() === value.toLowerCase())) return;
    onChange([...options, { label: value, in_stock: true }]);
    setDraft("");
  }

  return (
    <div>
      <p className="mb-1.5 text-sm font-medium text-ink">{label}</p>
      <div className="mb-2 flex flex-wrap gap-2">
        {options.map((opt, i) => (
          <span
            key={opt.label}
            className="flex items-center gap-1.5 rounded-full border border-line bg-white px-3 py-1 text-xs"
          >
            {opt.label}
            <button
              type="button"
              onClick={() =>
                onChange(
                  options.map((o, idx) => (idx === i ? { ...o, in_stock: !o.in_stock } : o))
                )
              }
              className={opt.in_stock ? "text-green-600" : "text-neutral-400"}
              title={opt.in_stock ? "En stock (click para marcar agotado)" : "Agotado (click para reactivar)"}
            >
              {opt.in_stock ? <Eye size={12} /> : <EyeOff size={12} />}
            </button>
            <button
              type="button"
              onClick={() => onChange(options.filter((_, idx) => idx !== i))}
              className="text-terracotta"
            >
              <Trash2 size={11} />
            </button>
          </span>
        ))}
      </div>
      <div className="flex gap-2">
        <input
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              addOption();
            }
          }}
          placeholder={placeholder}
          className="input flex-1"
        />
        <button
          type="button"
          onClick={addOption}
          className="flex items-center gap-1 rounded-full border border-line px-3 py-2 text-xs font-semibold text-ink hover:bg-blush"
        >
          <Plus size={13} /> Agregar
        </button>
      </div>
    </div>
  );
}

export default function ProductForm({
  product,
  categories,
}: {
  product?: Product;
  categories: Category[];
}) {
  const router = useRouter();
  const showToast = useToast();
  const isEditing = Boolean(product);

  const [name, setName] = useState(product?.name ?? "");
  const [price, setPrice] = useState(product?.price?.toString() ?? "");
  const [category, setCategory] = useState(product?.category ?? categories[0]?.slug ?? "");
  const [variant, setVariant] = useState(product?.variant ?? "");
  const [sizeNote, setSizeNote] = useState(product?.size_note ?? "");
  const [type, setType] = useState(product?.type ?? "");
  const [onSale, setOnSale] = useState(product?.on_sale ?? false);
  const [active, setActive] = useState(product?.active ?? true);
  const [inStock, setInStock] = useState(product?.in_stock ?? true);
  const [stockQuantity, setStockQuantity] = useState(
    product?.stock_quantity != null ? String(product.stock_quantity) : ""
  );
  const [sizes, setSizes] = useState<ProductOption[]>(product?.sizes ?? []);
  const [colors, setColors] = useState<ProductOption[]>(product?.colors ?? []);
  const [description, setDescription] = useState(product?.description ?? "");
  const [images, setImages] = useState<string[]>(product?.images ?? []);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function handleStockQuantityChange(value: string) {
    setStockQuantity(value);
    const n = Number(value);
    if (value !== "" && !Number.isNaN(n)) {
      setInStock(n > 0);
    }
  }

  async function handleImageUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    setUploading(true);
    setError(null);
    try {
      const supabase = createClient();
      const uploaded: string[] = [];
      for (const file of Array.from(files)) {
        const path = `${Date.now()}-${slugify(file.name)}`;
        const { error: uploadError } = await supabase.storage
          .from("products")
          .upload(path, file, { upsert: false });
        if (uploadError) throw uploadError;
        const { data } = supabase.storage.from("products").getPublicUrl(path);
        uploaded.push(data.publicUrl);
      }
      setImages((prev) => [...prev, ...uploaded]);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "No se pudo subir la imagen. Verifica que el bucket 'products' exista y sea público."
      );
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  }

  function removeImage(url: string) {
    setImages((prev) => prev.filter((i) => i !== url));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSaving(true);
    try {
      const supabase = createClient();
      const payload = {
        name,
        slug: product?.slug ?? slugify(name),
        price: Number(price),
        category,
        variant: variant || null,
        size_note: sizeNote || null,
        type: type || null,
        on_sale: onSale,
        active,
        in_stock: inStock,
        stock_quantity: stockQuantity === "" ? null : Number(stockQuantity),
        sizes,
        colors,
        description: description || null,
        images,
      };

      if (isEditing && product) {
        const { error: updateError } = await supabase
          .from("products")
          .update(payload)
          .eq("id", product.id);
        if (updateError) throw updateError;
        showToast("Producto actualizado");
      } else {
        const { error: insertError } = await supabase.from("products").insert(payload);
        if (insertError) throw insertError;
        showToast("Producto creado");
      }

      router.push("/admin/productos");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "No se pudo guardar el producto.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="grid gap-6 lg:grid-cols-[1.3fr_1fr]">
      <div className="flex flex-col gap-4">
        <Field label="Nombre">
          <input
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="input"
          />
        </Field>

        <div className="grid grid-cols-2 gap-4">
          <Field label="Precio (S/)">
            <input
              required
              type="number"
              step="0.01"
              min="0"
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              className="input"
            />
          </Field>
          <Field label="Categoría">
            <select value={category} onChange={(e) => setCategory(e.target.value)} className="input">
              {categories.map((c) => (
                <option key={c.id} value={c.slug}>
                  {c.name}
                </option>
              ))}
            </select>
          </Field>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <Field label="Variante (opcional)">
            <input
              value={variant}
              onChange={(e) => setVariant(e.target.value)}
              placeholder="Disponible también en dorado"
              className="input"
            />
          </Field>
          <Field label="Nota de talla en texto (opcional, solo informativa)">
            <input
              value={sizeNote}
              onChange={(e) => setSizeNote(e.target.value)}
              placeholder="Talla 8"
              className="input"
            />
          </Field>
        </div>

        <OptionListEditor
          label="Tallas seleccionables (deja vacío si es talla única / regulable)"
          placeholder="Ej: Talla 8"
          options={sizes}
          onChange={setSizes}
        />

        <OptionListEditor
          label="Colores seleccionables (deja vacío si solo tiene un color)"
          placeholder="Ej: Dorado"
          options={colors}
          onChange={setColors}
        />

        <Field label="Tipo (para filtros, opcional)">
          <input
            value={type}
            onChange={(e) => setType(e.target.value)}
            placeholder="pulsera, collar, set..."
            className="input"
          />
        </Field>

        <Field label="Descripción (opcional)">
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={4}
            className="input resize-none"
          />
        </Field>

        <div className="flex gap-6">
          <label className="flex items-center gap-2 text-sm text-ink">
            <input type="checkbox" checked={onSale} onChange={(e) => setOnSale(e.target.checked)} />
            En Summer Sale
          </label>
          <label className="flex items-center gap-2 text-sm text-ink">
            <input type="checkbox" checked={active} onChange={(e) => setActive(e.target.checked)} />
            Visible en la tienda
          </label>
          <label className="flex items-center gap-2 text-sm text-ink">
            <input
              type="checkbox"
              checked={inStock}
              onChange={(e) => setInStock(e.target.checked)}
            />
            Hay stock
          </label>
        </div>

        <Field label="Cantidad en stock (opcional — déjalo vacío si no llevas la cuenta exacta)">
          <input
            type="number"
            min="0"
            step="1"
            value={stockQuantity}
            onChange={(e) => handleStockQuantityChange(e.target.value)}
            placeholder="Ej: 5"
            className="input max-w-[140px]"
          />
          <span className="mt-1 block text-xs text-ink-soft">
            Si pones 0, &quot;Hay stock&quot; se desmarca solo (y viceversa).
          </span>
        </Field>

        {error && <p className="text-sm text-terracotta">{error}</p>}

        <div className="mt-2 flex gap-3">
          <button
            type="submit"
            disabled={saving}
            className="flex items-center gap-2 rounded-full bg-ink px-6 py-3 text-sm font-semibold text-ivory transition hover:bg-ink/90 active:scale-95 disabled:opacity-60"
          >
            {saving && <Loader2 size={16} className="animate-spin" />}
            {isEditing ? "Guardar cambios" : "Crear producto"}
          </button>
          <button
            type="button"
            onClick={() => router.push("/admin/productos")}
            className="rounded-full border border-line px-6 py-3 text-sm font-semibold text-ink transition hover:bg-blush"
          >
            Cancelar
          </button>
        </div>
      </div>

      <div>
        <p className="mb-2 text-sm font-medium text-ink">Fotos del producto</p>
        <div className="grid grid-cols-3 gap-2">
          {images.map((url) => (
            <div key={url} className="group relative aspect-square overflow-hidden rounded-xl border border-line">
              <Image src={url} alt="" fill className="object-cover" />
              <button
                type="button"
                onClick={() => removeImage(url)}
                className="absolute right-1 top-1 flex h-6 w-6 items-center justify-center rounded-full bg-black/60 text-white opacity-0 transition group-hover:opacity-100"
              >
                <Trash2 size={12} />
              </button>
            </div>
          ))}
          <label className="flex aspect-square cursor-pointer flex-col items-center justify-center gap-1.5 rounded-xl border border-dashed border-line text-ink-soft transition hover:border-gold hover:text-gold-dark">
            {uploading ? <Loader2 size={20} className="animate-spin" /> : <Upload size={20} />}
            <span className="text-[11px]">Subir foto</span>
            <input
              type="file"
              accept="image/*"
              multiple
              className="hidden"
              onChange={handleImageUpload}
              disabled={uploading}
            />
          </label>
        </div>
        <p className="mt-2 text-xs text-ink-soft">
          Recomendado: fotos cuadradas, fondo claro. La primera foto es la principal.
        </p>
      </div>

      <style jsx>{`
        :global(.input) {
          border: 1px solid var(--color-line);
          background: white;
          border-radius: 0.75rem;
          padding: 0.65rem 0.9rem;
          font-size: 0.875rem;
          outline: none;
        }
        :global(.input:focus) {
          border-color: var(--color-gold);
        }
      `}</style>
    </form>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="flex flex-col gap-1.5">
      <span className="text-sm font-medium text-ink">{label}</span>
      {children}
    </label>
  );
}
