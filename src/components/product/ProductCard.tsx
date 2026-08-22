"use client";

import Link from "next/link";
import { ShoppingBag, MessageCircle } from "lucide-react";
import type { Product } from "@/lib/types";
import ProductImage from "./ProductImage";
import { formatPrice } from "@/lib/format";
import { useCartStore } from "@/lib/cart-store";
import { useToast } from "@/components/ui/Toast";
import { buildWhatsAppLink, productOrderMessage } from "@/lib/whatsapp";

export default function ProductCard({
  product,
  whatsapp,
}: {
  product: Product;
  whatsapp: string;
}) {
  const addItem = useCartStore((s) => s.addItem);
  const showToast = useToast();
  const needsOptions = product.sizes.length > 0 || product.colors.length > 0;
  const outOfStock = !product.in_stock;

  function handleAdd(e: React.MouseEvent) {
    e.preventDefault();
    e.stopPropagation();
    addItem({
      productId: product.id,
      slug: product.slug,
      name: product.name,
      price: product.price,
      image: product.images[0] ?? null,
    });
    showToast(`${product.name} agregado al carrito`);
  }

  return (
    <Link
      href={`/producto/${product.slug}`}
      className="group flex flex-col overflow-hidden rounded-2xl border border-line bg-white/60 transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-gold-light/40"
    >
      <div className="relative overflow-hidden">
        <ProductImage
          src={product.images[0]}
          name={product.name}
          className={`aspect-square w-full ${outOfStock ? "opacity-60 grayscale-[30%]" : ""}`}
        />

        {outOfStock ? (
          <span className="absolute left-3 top-3 rounded-full bg-ink px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-white shadow">
            Agotado
          </span>
        ) : (
          product.on_sale && (
            <span className="absolute left-3 top-3 rounded-full bg-terracotta px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-white shadow">
              Sale
            </span>
          )
        )}

        {product.images.length > 1 && (
          <span className="absolute right-3 top-3 rounded-full bg-black/55 px-2 py-0.5 text-[10px] font-medium text-white">
            +{product.images.length - 1}
          </span>
        )}

        {!outOfStock && (
          <div className="absolute inset-x-0 bottom-0 flex translate-y-full gap-2 bg-gradient-to-t from-black/50 to-transparent p-3 transition-transform duration-300 group-hover:translate-y-0">
            {needsOptions ? (
              <span className="flex flex-1 items-center justify-center gap-1.5 rounded-full bg-white px-3 py-2 text-xs font-semibold text-ink shadow">
                Ver opciones
              </span>
            ) : (
              <button
                onClick={handleAdd}
                className="flex flex-1 items-center justify-center gap-1.5 rounded-full bg-white px-3 py-2 text-xs font-semibold text-ink shadow transition hover:bg-gold-light active:scale-95"
              >
                <ShoppingBag size={14} /> Agregar
              </button>
            )}
            <button
              type="button"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                window.open(
                  buildWhatsAppLink(whatsapp, productOrderMessage(product.name, product.price)),
                  "_blank",
                  "noopener,noreferrer"
                );
              }}
              className="flex items-center justify-center rounded-full bg-[#25D366] p-2 text-white shadow transition hover:brightness-105 active:scale-95"
              aria-label={`Pedir ${product.name} por WhatsApp`}
            >
              <MessageCircle size={16} />
            </button>
          </div>
        )}
      </div>

      <div className="flex flex-1 flex-col gap-1 p-3.5">
        <h3 className="font-display text-[15px] capitalize leading-snug text-ink">
          {product.name.toLowerCase()}
        </h3>
        {product.size_note && (
          <span className="text-[11px] text-ink-soft">{product.size_note}</span>
        )}
        {product.variant && (
          <span className="text-[11px] text-gold-dark">{product.variant}</span>
        )}
        <span className="mt-1.5 font-semibold text-ink">{formatPrice(product.price)}</span>
      </div>
    </Link>
  );
}
