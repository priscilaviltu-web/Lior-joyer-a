"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Plus, Trash2, Save, Loader2, Eye, EyeOff } from "lucide-react";
import type { ShippingZone } from "@/lib/types";
import { createClient } from "@/lib/supabase/client";
import { useToast } from "@/components/ui/Toast";

export default function ShippingZonesManager({ zones }: { zones: ShippingZone[] }) {
  const [items, setItems] = useState(zones);
  const [newName, setNewName] = useState("");
  const [newPrice, setNewPrice] = useState("");
  const [savingId, setSavingId] = useState<string | null>(null);
  const router = useRouter();
  const showToast = useToast();

  async function handleAdd() {
    if (!newName.trim()) return;
    const supabase = createClient();
    const { error } = await supabase.from("shipping_zones").insert({
      name: newName.trim(),
      price: Number(newPrice) || 0,
      sort_order: items.length,
    });
    if (error) {
      showToast("No se pudo crear la zona.");
      return;
    }
    setNewName("");
    setNewPrice("");
    showToast("Zona creada");
    router.refresh();
  }

  async function handleSave(zone: ShippingZone) {
    setSavingId(zone.id);
    const supabase = createClient();
    const { error } = await supabase
      .from("shipping_zones")
      .update({ name: zone.name, price: zone.price })
      .eq("id", zone.id);
    setSavingId(null);
    if (error) {
      showToast("No se pudo guardar.");
      return;
    }
    showToast("Guardado");
    router.refresh();
  }

  async function toggleActive(zone: ShippingZone) {
    const supabase = createClient();
    const { error } = await supabase
      .from("shipping_zones")
      .update({ active: !zone.active })
      .eq("id", zone.id);
    if (error) {
      showToast("No se pudo actualizar.");
      return;
    }
    router.refresh();
  }

  async function handleDelete(id: string) {
    if (!confirm("¿Eliminar esta zona de entrega?")) return;
    const supabase = createClient();
    const { error } = await supabase.from("shipping_zones").delete().eq("id", id);
    if (error) {
      showToast("No se pudo eliminar.");
      return;
    }
    setItems((prev) => prev.filter((z) => z.id !== id));
    showToast("Zona eliminada");
  }

  return (
    <div className="flex flex-col gap-4">
      <p className="text-sm text-ink-soft">
        Costo de envío según qué tan lejos esté la zona del almacén. Se muestra al
        cliente en el carrito y se suma automáticamente al total.
      </p>

      {items.map((zone, i) => (
        <div key={zone.id} className="rounded-2xl border border-line bg-white p-4">
          <div className="mb-2 flex gap-2">
            <input
              value={zone.name}
              onChange={(e) =>
                setItems((prev) =>
                  prev.map((z, idx) => (idx === i ? { ...z, name: e.target.value } : z))
                )
              }
              className="flex-1 rounded-lg border border-line px-3 py-2 text-sm outline-none focus:border-gold"
              placeholder="Distritos incluidos en esta zona"
            />
            <div className="flex items-center gap-1 rounded-lg border border-line px-3">
              <span className="text-sm text-ink-soft">S/</span>
              <input
                type="number"
                step="0.5"
                min="0"
                value={zone.price}
                onChange={(e) =>
                  setItems((prev) =>
                    prev.map((z, idx) =>
                      idx === i ? { ...z, price: Number(e.target.value) } : z
                    )
                  )
                }
                className="w-20 py-2 text-sm outline-none"
              />
            </div>
          </div>
          <div className="flex justify-end gap-2">
            <button
              onClick={() => toggleActive(zone)}
              className={`flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium ${
                zone.active ? "bg-green-50 text-green-700" : "bg-neutral-100 text-neutral-500"
              }`}
            >
              {zone.active ? <Eye size={12} /> : <EyeOff size={12} />}
              {zone.active ? "Visible" : "Oculta"}
            </button>
            <button
              onClick={() => handleDelete(zone.id)}
              className="flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium text-terracotta hover:bg-blush"
            >
              <Trash2 size={13} /> Eliminar
            </button>
            <button
              onClick={() => handleSave(zone)}
              disabled={savingId === zone.id}
              className="flex items-center gap-1.5 rounded-full bg-ink px-3 py-1.5 text-xs font-medium text-ivory hover:bg-ink/90"
            >
              {savingId === zone.id ? (
                <Loader2 size={13} className="animate-spin" />
              ) : (
                <Save size={13} />
              )}
              Guardar
            </button>
          </div>
        </div>
      ))}

      <div className="rounded-2xl border border-dashed border-line p-4">
        <p className="mb-2 text-sm font-medium text-ink">Nueva zona</p>
        <div className="mb-2 flex gap-2">
          <input
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            placeholder="Ej: San Isidro, Miraflores"
            className="flex-1 rounded-lg border border-line px-3 py-2 text-sm outline-none focus:border-gold"
          />
          <div className="flex items-center gap-1 rounded-lg border border-line px-3">
            <span className="text-sm text-ink-soft">S/</span>
            <input
              type="number"
              step="0.5"
              min="0"
              value={newPrice}
              onChange={(e) => setNewPrice(e.target.value)}
              placeholder="0"
              className="w-20 py-2 text-sm outline-none"
            />
          </div>
        </div>
        <button
          onClick={handleAdd}
          className="flex items-center gap-1.5 rounded-full bg-ink px-4 py-2 text-xs font-semibold text-ivory hover:bg-ink/90"
        >
          <Plus size={13} /> Agregar zona
        </button>
      </div>
    </div>
  );
}
