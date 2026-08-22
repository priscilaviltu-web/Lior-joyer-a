"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Menu, X, ShoppingBag } from "lucide-react";
import type { SiteSettings } from "@/lib/types";
import { useCartStore, cartCount } from "@/lib/cart-store";

const NAV_LINKS = [
  { href: "/", label: "Inicio" },
  { href: "/categoria/anillos", label: "Anillos" },
  { href: "/categoria/pulseras", label: "Pulseras" },
  { href: "/categoria/aretes", label: "Aretes" },
  { href: "/categoria/summer-sale", label: "Summer Sale" },
];

export default function Header({ settings }: { settings: SiteSettings }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const pathname = usePathname();
  const items = useCartStore((s) => s.items);
  const openCart = useCartStore((s) => s.open);
  const count = cartCount(items);

  return (
    <header className="sticky top-0 z-40 border-b border-line/70 bg-ivory/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
        <Link href="/" className="flex items-center gap-2 font-display text-2xl tracking-wide text-ink">
          {settings.logo_url ? (
            <Image
              src={settings.logo_url}
              alt={settings.brand_name || "Lior"}
              width={40}
              height={40}
              className="h-9 w-9 rounded-full object-cover"
            />
          ) : null}
          {settings.brand_name || "Lior"}
        </Link>

        <nav className="hidden items-center gap-7 md:flex">
          {NAV_LINKS.map((link) => {
            const active = pathname === link.href;
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`relative py-1 text-sm tracking-wide transition-colors hover:text-gold-dark ${
                  active ? "text-gold-dark" : "text-ink"
                } ${link.label === "Summer Sale" ? "font-semibold text-terracotta" : ""}`}
              >
                {link.label}
                {active && (
                  <span className="absolute -bottom-1 left-0 h-[2px] w-full rounded-full bg-gold" />
                )}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2">
          <button
            onClick={openCart}
            className="relative flex h-10 w-10 items-center justify-center rounded-full text-ink transition hover:bg-blush active:scale-95"
            aria-label="Ver carrito"
          >
            <ShoppingBag size={20} />
            {count > 0 && (
              <span className="absolute -top-0.5 -right-0.5 flex h-4.5 min-w-4.5 items-center justify-center rounded-full bg-terracotta px-1 text-[10px] font-semibold text-white">
                {count}
              </span>
            )}
          </button>
          <button
            onClick={() => setMobileOpen(true)}
            className="flex h-10 w-10 items-center justify-center rounded-full text-ink transition hover:bg-blush active:scale-95 md:hidden"
            aria-label="Abrir menú"
          >
            <Menu size={22} />
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 md:hidden">
          <div className="absolute inset-0 bg-black/60" onClick={() => setMobileOpen(false)} />
          <div className="absolute right-0 top-0 flex h-full w-72 max-w-[85vw] flex-col gap-1 bg-ivory p-6 shadow-2xl">
            <div className="mb-6 flex items-center justify-between">
              <span className="font-display text-xl">{settings.brand_name || "Lior"}</span>
              <button
                onClick={() => setMobileOpen(false)}
                className="flex h-9 w-9 items-center justify-center rounded-full hover:bg-blush"
                aria-label="Cerrar menú"
              >
                <X size={20} />
              </button>
            </div>
            {NAV_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className={`rounded-lg px-3 py-3 text-base transition hover:bg-blush ${
                  link.label === "Summer Sale" ? "font-semibold text-terracotta" : "text-ink"
                }`}
              >
                {link.label}
              </Link>
            ))}
          </div>
        </div>
      )}
    </header>
  );
}
