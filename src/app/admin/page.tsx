import Link from "next/link";
import { Gem, Tags, ReceiptText, PlusCircle } from "lucide-react";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createClient } from "@/lib/supabase/server";
import NotConfiguredNotice from "@/components/admin/NotConfiguredNotice";

export default async function AdminDashboardPage() {
  if (!isSupabaseConfigured) {
    return (
      <div>
        <h1 className="mb-6 font-display text-2xl text-ink">Resumen</h1>
        <NotConfiguredNotice />
      </div>
    );
  }

  const supabase = await createClient();
  const [{ count: totalProducts }, { count: activeProducts }, { count: categories }, { count: pendingOrders }] =
    await Promise.all([
      supabase.from("products").select("*", { count: "exact", head: true }),
      supabase.from("products").select("*", { count: "exact", head: true }).eq("active", true),
      supabase.from("categories").select("*", { count: "exact", head: true }),
      supabase.from("orders").select("*", { count: "exact", head: true }).eq("status", "pending"),
    ]);

  const stats = [
    { label: "Productos", value: totalProducts ?? 0, icon: Gem, href: "/admin/productos" },
    { label: "Productos activos", value: activeProducts ?? 0, icon: Gem, href: "/admin/productos" },
    { label: "Categorías", value: categories ?? 0, icon: Tags, href: "/admin/categorias" },
    { label: "Pedidos pendientes", value: pendingOrders ?? 0, icon: ReceiptText, href: "/admin/pedidos" },
  ];

  return (
    <div>
      <div className="mb-8 flex items-center justify-between">
        <h1 className="font-display text-2xl text-ink">Resumen</h1>
        <Link
          href="/admin/productos/nuevo"
          className="flex items-center gap-2 rounded-full bg-ink px-4 py-2.5 text-sm font-semibold text-ivory transition hover:bg-ink/90 active:scale-95"
        >
          <PlusCircle size={16} /> Nuevo producto
        </Link>
      </div>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {stats.map((s) => (
          <Link
            key={s.label}
            href={s.href}
            className="rounded-2xl border border-line bg-white p-5 transition hover:-translate-y-0.5 hover:shadow-md"
          >
            <s.icon size={20} className="text-gold-dark" />
            <p className="mt-3 font-display text-3xl text-ink">{s.value}</p>
            <p className="mt-1 text-sm text-ink-soft">{s.label}</p>
          </Link>
        ))}
      </div>

      <div className="mt-10 rounded-2xl border border-line bg-white p-6">
        <h2 className="font-display text-lg text-ink">Primeros pasos</h2>
        <ul className="mt-3 list-disc space-y-1.5 pl-5 text-sm text-ink-soft">
          <li>Sube las fotos reales de tus joyas desde “Productos”.</li>
          <li>Revisa el texto de inicio y el WhatsApp en “Configuración”.</li>
          <li>Cuando tengas tus credenciales de Mercado Pago, agrégalas en tus variables de entorno.</li>
          <li>Los pedidos pagados con Mercado Pago aparecerán en “Pedidos”.</li>
        </ul>
      </div>
    </div>
  );
}
