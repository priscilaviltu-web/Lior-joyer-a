"use client";

import { useState } from "react";
import { Minus, Plus, ShoppingBag, MessageCircle } from "lucide-react";
import type { Product } from "@/lib/types";
import { useCartStore } from "@/lib/cart-store";
import { useToast } from "@/components/ui/Toast";
import { buildWhatsAppLink, productOrderMessage } from "@/lib/whatsapp";

export default function ProductDetailActions({
  product,
  whatsapp,
}: {
  product: Product;
  whatsapp: string;
}) {
  const [qty, setQty] = useState(1);
  const addItem = useCartStore((s) => s.addItem);
  const openCart = useCartStore((s) => s.open);
  const showToast = useToast();

  function handleAdd() {
    addItem(
      {
        productId: product.id,
        slug: product.slug,
        name: product.name,
        price: product.price,
        image: product.images[0] ?? null,
      },
      qty
    );
    showToast(`${product.name} agregado al carrito`);
    openCart();
  }

  return (
    <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:items-center">
      <div className="flex items-center gap-3 rounded-full border border-line bg-white px-3 py-2">
        <button
          onClick={() => setQty((q) => Math.max(1, q - 1))}
          className="flex h-7 w-7 items-center justify-center rounded-full hover:bg-blush"
        >
          <Minus size={14} />
        </button>
        <span className="w-5 text-center text-sm">{qty}</span>
        <button
          onClick={() => setQty((q) => q + 1)}
          className="flex h-7 w-7 items-center justify-center rounded-full hover:bg-blush"
        >
          <Plus size={14} />
        </button>
      </div>

      <button
        onClick={handleAdd}
        className="flex flex-1 items-center justify-center gap-2 rounded-full bg-ink px-6 py-3 text-sm font-semibold text-ivory shadow transition hover:-translate-y-0.5 hover:shadow-lg active:scale-95"
      >
        <ShoppingBag size={16} /> Agregar al carrito
      </button>

      <a
        href={buildWhatsAppLink(whatsapp, productOrderMessage(product.name, product.price))}
        target="_blank"
        rel="noopener noreferrer"
        className="flex items-center justify-center gap-2 rounded-full bg-[#25D366] px-5 py-3 text-sm font-semibold text-white shadow transition hover:brightness-105 active:scale-95"
      >
        <MessageCircle size={16} /> Pedir directo
      </a>
    </div>
  );
}
