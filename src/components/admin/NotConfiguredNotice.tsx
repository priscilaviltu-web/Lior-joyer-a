import { AlertTriangle } from "lucide-react";

export default function NotConfiguredNotice() {
  return (
    <div className="flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-5 text-amber-900">
      <AlertTriangle size={20} className="mt-0.5 shrink-0" />
      <div className="text-sm leading-relaxed">
        <p className="font-semibold">Supabase todavía no está configurado.</p>
        <p className="mt-1">
          El sitio público funciona con el catálogo de muestra, pero el panel de
          administrador necesita una base de datos para guardar cambios. Sigue los
          pasos del archivo <code className="rounded bg-amber-100 px-1">README.md</code>{" "}
          (crear proyecto gratis en Supabase, ejecutar{" "}
          <code className="rounded bg-amber-100 px-1">supabase/schema.sql</code> y{" "}
          <code className="rounded bg-amber-100 px-1">supabase/seed.sql</code>, y
          completar <code className="rounded bg-amber-100 px-1">.env.local</code>).
        </p>
      </div>
    </div>
  );
}
