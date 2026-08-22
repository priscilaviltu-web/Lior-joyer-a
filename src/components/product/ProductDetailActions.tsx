"use client";

import { useMemo, useState } from "react";
import { Minus, Plus, ShoppingBag, MessageCircle, BellRing } from "lucide-react";
import type { Product, ProductOption } from "@/lib/types";
import { useCartStore } from "@/lib/cart-store";
import { useToast } from "@/components/ui/Toast";
import { buildWhatsAppLink, productOrderMessage } from "@/lib/whatsapp";
import { cn } from "@/lib/cn";

function OptionPicker({
  label,
  options,
  selected,
  onSelect,
}: {
  label: string;
  options: ProductOption[];
  selected: string | null;
  onSelect: (label: string) => void;
}) {
  return (
    <div className="mb-4">
      <p className="mb-2 text-sm font-medium text-ink">{label}</p>
      <div className="flex flex-wrap gap-2">
        {options.map((opt) => {
          const isSelected = selected === opt.label;
          return (
            <button
              key={opt.label}
              type="button"
              disabled={!opt.in_stock}
              onClick={() => onSelect(opt.label)}
              className={cn(
                "relative rounded-full border px-4 py-1.5 text-sm transition",
                !opt.in_stock &&
                  "cursor-not-allowed border-line/60 text-ink-soft/50 line-through",
                opt.in_stock &&
                  isSelected &&
                  "border-gold bg-gold-light/60 text-ink font-medium",
                opt.in_stock &&
                  !isSelected &&
                  "border-line text-ink hover:border-gold"
              )}
            >
              {opt.label}
              {!opt.in_stock && (
                <span className="ml-1 text-[10px] uppercase">agotado</span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}

export default function ProductDetailActions({
  product,
  whatsapp,
}: {
  product: Product;
  whatsapp: string;
}) {
  const [qty, setQty] = useState(1);
  const [selectedSize, setSelectedSize] = useState<string | null>(null);
  const [selectedColor, setSelectedColor] = useState<string | null>(null);
  const [attemptedAdd, setAttemptedAdd] = useState(false);
  const addItem = useCartStore((s) => s.addItem);
  const openCart = useCartStore((s) => s.open);
  const showToast = useToast();

  const needsSize = product.sizes.length > 0;
  const needsColor = product.colors.length > 0;
  const missingSize = needsSize && !selectedSize;
  const missingColor = needsColor && !selectedColor;

  const variantSuffix = useMemo(() => {
    const parts = [selectedSize, selectedColor].filter(Boolean);
    return parts.length ? ` (${parts.join(", ")})` : "";
  }, [selectedSize, selectedColor]);

  function handleAdd() {
    if (missingSize || missingColor) {
      setAttemptedAdd(true);
      return;
    }
    addItem(
      {
        productId: `${product.id}${selectedSize ?? ""}${selectedColor ?? ""}`,
        slug: product.slug,
        name: `${product.name}${variantSuffix}`,
        price: product.price,
        image: product.images[0] ?? null,
      },
      qty
    );
    showToast(`${product.name} agregado al carrito`);
    openCart();
  }

  if (!product.in_stock) {
    return (
      <div className="mt-7">
        <p className="mb-3 inline-flex items-center gap-2 rounded-full bg-blush px-4 py-2 text-sm font-medium text-terracotta">
          Este producto está agotado por ahora
        </p>
        <a
          href={buildWhatsAppLink(
            whatsapp,
            `Hola! Quiero saber cuándo vuelve a haber stock de: ${product.name}`
          )}
          target="_blank"
          rel="noopener noreferrer"
          className="flex w-fit items-center justify-center gap-2 rounded-full bg-[#25D366] px-5 py-3 text-sm font-semibold text-white shadow transition hover:brightness-105 active:scale-95"
        >
          <BellRing size={16} /> Avísenme cuando esté disponible
        </a>
      </div>
    );
  }

  return (
    <div className="mt-7">
      {needsSize && (
        <OptionPicker
          label="Talla"
          options={product.sizes}
          selected={selectedSize}
          onSelect={(l) => setSelectedSize(l)}
        />
      )}
      {needsColor && (
        <OptionPicker
          label="Color"
          options={product.colors}
          selected={selectedColor}
          onSelect={(l) => setSelectedColor(l)}
        />
      )}
      {attemptedAdd && (missingSize || missingColor) && (
        <p className="mb-3 text-xs text-terracotta">
          Elige {missingSize && "una talla"}
          {missingSize && missingColor && " y "}
          {missingColor && "un color"} antes de agregar al carrito.
        </p>
      )}

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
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
          href={buildWhatsAppLink(
            whatsapp,
            productOrderMessage(`${product.name}${variantSuffix}`, product.price)
          )}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center justify-center gap-2 rounded-full bg-[#25D366] px-5 py-3 text-sm font-semibold text-white shadow transition hover:brightness-105 active:scale-95"
        >
          <MessageCircle size={16} /> Pedir directo
        </a>
      </div>
    </div>
  );
}
