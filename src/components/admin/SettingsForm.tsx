"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { Loader2, Upload, Trash2 } from "lucide-react";
import type { SiteSettings } from "@/lib/types";
import { createClient } from "@/lib/supabase/client";
import { slugify } from "@/lib/slug";
import { useToast } from "@/components/ui/Toast";

export default function SettingsForm({ settings }: { settings: SiteSettings }) {
  const router = useRouter();
  const showToast = useToast();
  const [form, setForm] = useState(settings);
  const [saving, setSaving] = useState(false);
  const [uploadingLogo, setUploadingLogo] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function update<K extends keyof SiteSettings>(key: K, value: SiteSettings[K]) {
    setForm((f) => ({ ...f, [key]: value }));
  }

  async function handleLogoUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingLogo(true);
    setError(null);
    try {
      const supabase = createClient();
      const path = `branding/${Date.now()}-${slugify(file.name)}`;
      const { error: uploadError } = await supabase.storage
        .from("products")
        .upload(path, file, { upsert: false });
      if (uploadError) throw uploadError;
      const { data } = supabase.storage.from("products").getPublicUrl(path);
      update("logo_url", data.publicUrl);
    } catch (err) {
      setError(err instanceof Error ? err.message : "No se pudo subir el logo.");
    } finally {
      setUploadingLogo(false);
      e.target.value = "";
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError(null);
    try {
      const supabase = createClient();
      const { error: updateError } = await supabase
        .from("site_settings")
        .update({ ...form, id: 1 })
        .eq("id", 1);
      if (updateError) throw updateError;
      showToast("Configuración guardada");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "No se pudo guardar.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex max-w-2xl flex-col gap-4">
      <Field label="Logo">
        <div className="flex items-center gap-4">
          {form.logo_url ? (
            <div className="relative h-16 w-16 overflow-hidden rounded-full border border-line">
              <Image src={form.logo_url} alt="Logo" fill className="object-cover" />
            </div>
          ) : (
            <div className="flex h-16 w-16 items-center justify-center rounded-full border border-dashed border-line text-xs text-ink-soft">
              Sin logo
            </div>
          )}
          <label className="flex cursor-pointer items-center gap-1.5 rounded-full border border-line bg-white px-4 py-2 text-xs font-semibold text-ink transition hover:bg-blush">
            {uploadingLogo ? (
              <Loader2 size={13} className="animate-spin" />
            ) : (
              <Upload size={13} />
            )}
            Subir logo
            <input
              type="file"
              accept="image/*"
              className="hidden"
              onChange={handleLogoUpload}
              disabled={uploadingLogo}
            />
          </label>
          {form.logo_url && (
            <button
              type="button"
              onClick={() => update("logo_url", null)}
              className="flex items-center gap-1 text-xs text-terracotta hover:underline"
            >
              <Trash2 size={12} /> Quitar
            </button>
          )}
        </div>
      </Field>

      <Field label="Nombre de la marca">
        <input
          value={form.brand_name}
          onChange={(e) => update("brand_name", e.target.value)}
          className="input"
        />
      </Field>

      <Field label="Frase principal (hero)">
        <input
          value={form.tagline}
          onChange={(e) => update("tagline", e.target.value)}
          className="input"
        />
      </Field>

      <Field label="Texto “Sobre nosotros”">
        <textarea
          value={form.about}
          onChange={(e) => update("about", e.target.value)}
          rows={4}
          className="input resize-none"
        />
      </Field>

      <div className="grid grid-cols-2 gap-4">
        <Field label="WhatsApp (con código de país, solo números)">
          <input
            value={form.whatsapp}
            onChange={(e) => update("whatsapp", e.target.value.replace(/\D/g, ""))}
            placeholder="51943050080"
            className="input"
          />
        </Field>
        <Field label="WhatsApp (texto a mostrar)">
          <input
            value={form.whatsapp_display}
            onChange={(e) => update("whatsapp_display", e.target.value)}
            placeholder="943 050 080"
            className="input"
          />
        </Field>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <Field label="Link de Instagram">
          <input
            value={form.instagram}
            onChange={(e) => update("instagram", e.target.value)}
            className="input"
          />
        </Field>
        <Field label="Usuario de Instagram">
          <input
            value={form.instagram_handle}
            onChange={(e) => update("instagram_handle", e.target.value)}
            className="input"
          />
        </Field>
      </div>

      <Field label="Dirección del almacén (referencia interna, no se muestra al público)">
        <input
          value={form.warehouse_address}
          onChange={(e) => update("warehouse_address", e.target.value)}
          placeholder="Alberto del Campo 452, San Isidro, Lima"
          className="input"
        />
      </Field>

      <Field label="Insignias de confianza (separadas por coma)">
        <input
          value={form.badges.join(", ")}
          onChange={(e) => update("badges", e.target.value.split(",").map((s) => s.trim()).filter(Boolean))}
          className="input"
        />
      </Field>

      <Field label="Cargo por Mercado Pago (%) — lo paga el cliente, no ustedes">
        <input
          type="number"
          step="0.1"
          min="0"
          max="20"
          value={form.mp_surcharge_percent}
          onChange={(e) => update("mp_surcharge_percent", Number(e.target.value))}
          className="input"
        />
      </Field>

      {error && <p className="text-sm text-terracotta">{error}</p>}

      <button
        type="submit"
        disabled={saving}
        className="mt-2 flex w-fit items-center gap-2 rounded-full bg-ink px-6 py-3 text-sm font-semibold text-ivory transition hover:bg-ink/90 active:scale-95 disabled:opacity-60"
      >
        {saving && <Loader2 size={16} className="animate-spin" />}
        Guardar configuración
      </button>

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
