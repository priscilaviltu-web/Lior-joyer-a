"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  Gem,
  Tags,
  Settings,
  ReceiptText,
  LogOut,
  ExternalLink,
  Truck,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";

const LINKS = [
  { href: "/admin", label: "Resumen", icon: LayoutDashboard },
  { href: "/admin/productos", label: "Productos", icon: Gem },
  { href: "/admin/categorias", label: "Categorías", icon: Tags },
  { href: "/admin/envios", label: "Zonas de envío", icon: Truck },
  { href: "/admin/pedidos", label: "Pedidos", icon: ReceiptText },
  { href: "/admin/configuracion", label: "Configuración", icon: Settings },
];

export default function AdminSidebar() {
  const pathname = usePathname();
  const router = useRouter();

  async function handleLogout() {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push("/admin/login");
    router.refresh();
  }

  return (
    <aside className="flex w-60 shrink-0 flex-col border-r border-line bg-ivory-soft px-4 py-6">
      <Link href="/" className="mb-8 px-2 font-display text-xl text-ink">
        Lior <span className="text-xs font-sans text-ink-soft">admin</span>
      </Link>

      <nav className="flex flex-1 flex-col gap-1">
        {LINKS.map((link) => {
          const active =
            link.href === "/admin" ? pathname === "/admin" : pathname.startsWith(link.href);
          const Icon = link.icon;
          return (
            <Link
              key={link.href}
              href={link.href}
              className={`flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-medium transition ${
                active ? "bg-gold-light/60 text-ink" : "text-ink-soft hover:bg-white"
              }`}
            >
              <Icon size={17} /> {link.label}
            </Link>
          );
        })}
      </nav>

      <Link
        href="/"
        target="_blank"
        className="mb-1 flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm text-ink-soft transition hover:bg-white"
      >
        <ExternalLink size={17} /> Ver sitio
      </Link>
      <button
        onClick={handleLogout}
        className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-left text-sm text-terracotta transition hover:bg-white"
      >
        <LogOut size={17} /> Cerrar sesión
      </button>
    </aside>
  );
}
