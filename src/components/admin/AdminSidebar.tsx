"use client";

import { useState } from "react";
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
  Menu,
  X,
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

function NavLinks({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();
  const router = useRouter();

  async function handleLogout() {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push("/admin/login");
    router.refresh();
  }

  return (
    <>
      <nav className="flex flex-1 flex-col gap-1">
        {LINKS.map((link) => {
          const active =
            link.href === "/admin" ? pathname === "/admin" : pathname.startsWith(link.href);
          const Icon = link.icon;
          return (
            <Link
              key={link.href}
              href={link.href}
              onClick={onNavigate}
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
    </>
  );
}

export default function AdminSidebar() {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <>
      {/* Barra superior solo en celular/tablet */}
      <div className="flex items-center justify-between border-b border-line bg-ivory-soft px-4 py-3 lg:hidden">
        <Link href="/" className="font-display text-lg text-ink">
          Lior <span className="text-xs font-sans text-ink-soft">admin</span>
        </Link>
        <button
          onClick={() => setMobileOpen(true)}
          className="flex h-9 w-9 items-center justify-center rounded-full text-ink hover:bg-white"
          aria-label="Abrir menú de administrador"
        >
          <Menu size={20} />
        </button>
      </div>

      {/* Panel lateral fijo en pantallas grandes */}
      <aside className="hidden w-60 shrink-0 flex-col border-r border-line bg-ivory-soft px-4 py-6 lg:flex">
        <Link href="/" className="mb-8 px-2 font-display text-xl text-ink">
          Lior <span className="text-xs font-sans text-ink-soft">admin</span>
        </Link>
        <NavLinks />
      </aside>

      {/* Menú deslizable en celular/tablet */}
      {mobileOpen && (
        <div className="fixed inset-0 z-[80] lg:hidden">
          <div className="absolute inset-0 bg-black/40" onClick={() => setMobileOpen(false)} />
          <div className="absolute right-0 top-0 flex h-full w-72 max-w-[85vw] flex-col gap-1 bg-ivory-soft p-5 shadow-2xl">
            <div className="mb-6 flex items-center justify-between">
              <span className="font-display text-lg text-ink">Menú</span>
              <button
                onClick={() => setMobileOpen(false)}
                className="flex h-9 w-9 items-center justify-center rounded-full hover:bg-white"
                aria-label="Cerrar menú"
              >
                <X size={20} />
              </button>
            </div>
            <NavLinks onNavigate={() => setMobileOpen(false)} />
          </div>
        </div>
      )}
    </>
  );
}
