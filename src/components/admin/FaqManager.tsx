"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Plus, Trash2, Save, Loader2 } from "lucide-react";
import type { Faq } from "@/lib/types";
import { createClient } from "@/lib/supabase/client";
import { useToast } from "@/components/ui/Toast";

export default function FaqManager({ faqs }: { faqs: Faq[] }) {
  const [items, setItems] = useState(faqs);
  const [newQ, setNewQ] = useState("");
  const [newA, setNewA] = useState("");
  const [savingId, setSavingId] = useState<string | null>(null);
  const router = useRouter();
  const showToast = useToast();

  async function handleAdd() {
    if (!newQ.trim() || !newA.trim()) return;
    const supabase = createClient();
    const { error } = await supabase.from("faqs").insert({
      question: newQ,
      answer: newA,
      sort_order: items.length,
    });
    if (error) {
      showToast("No se pudo agregar la pregunta.");
      return;
    }
    setNewQ("");
    setNewA("");
    showToast("Pregunta agregada");
    router.refresh();
  }

  async function handleSave(faq: Faq) {
    setSavingId(faq.id);
    const supabase = createClient();
    const { error } = await supabase
      .from("faqs")
      .update({ question: faq.question, answer: faq.answer })
      .eq("id", faq.id);
    setSavingId(null);
    if (error) {
      showToast("No se pudo guardar.");
      return;
    }
    showToast("Guardado");
  }

  async function handleDelete(id: string) {
    if (!confirm("¿Eliminar esta pregunta?")) return;
    const supabase = createClient();
    const { error } = await supabase.from("faqs").delete().eq("id", id);
    if (error) {
      showToast("No se pudo eliminar.");
      return;
    }
    setItems((prev) => prev.filter((f) => f.id !== id));
    showToast("Eliminada");
  }

  return (
    <div className="flex flex-col gap-4">
      {items.map((faq, i) => (
        <div key={faq.id} className="rounded-2xl border border-line bg-white p-4">
          <input
            value={faq.question}
            onChange={(e) =>
              setItems((prev) =>
                prev.map((f, idx) => (idx === i ? { ...f, question: e.target.value } : f))
              )
            }
            className="mb-2 w-full rounded-lg border border-line px-3 py-2 text-sm font-medium outline-none focus:border-gold"
          />
          <textarea
            value={faq.answer}
            onChange={(e) =>
              setItems((prev) =>
                prev.map((f, idx) => (idx === i ? { ...f, answer: e.target.value } : f))
              )
            }
            rows={3}
            className="mb-2 w-full resize-none rounded-lg border border-line px-3 py-2 text-sm outline-none focus:border-gold"
          />
          <div className="flex justify-end gap-2">
            <button
              onClick={() => handleDelete(faq.id)}
              className="flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium text-terracotta hover:bg-blush"
            >
              <Trash2 size={13} /> Eliminar
            </button>
            <button
              onClick={() => handleSave(faq)}
              disabled={savingId === faq.id}
              className="flex items-center gap-1.5 rounded-full bg-ink px-3 py-1.5 text-xs font-medium text-ivory hover:bg-ink/90"
            >
              {savingId === faq.id ? <Loader2 size={13} className="animate-spin" /> : <Save size={13} />}
              Guardar
            </button>
          </div>
        </div>
      ))}

      <div className="rounded-2xl border border-dashed border-line p-4">
        <p className="mb-2 text-sm font-medium text-ink">Nueva pregunta</p>
        <input
          value={newQ}
          onChange={(e) => setNewQ(e.target.value)}
          placeholder="Pregunta"
          className="mb-2 w-full rounded-lg border border-line px-3 py-2 text-sm outline-none focus:border-gold"
        />
        <textarea
          value={newA}
          onChange={(e) => setNewA(e.target.value)}
          placeholder="Respuesta"
          rows={2}
          className="mb-2 w-full resize-none rounded-lg border border-line px-3 py-2 text-sm outline-none focus:border-gold"
        />
        <button
          onClick={handleAdd}
          className="flex items-center gap-1.5 rounded-full bg-ink px-4 py-2 text-xs font-semibold text-ivory hover:bg-ink/90"
        >
          <Plus size={13} /> Agregar
        </button>
      </div>
    </div>
  );
}
