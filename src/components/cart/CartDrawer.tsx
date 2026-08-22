"use client";

import { useMemo, useState } from "react";
import {
  X,
  Minus,
  Plus,
  Trash2,
  MessageCircle,
  CreditCard,
  Loader2,
  MapPin,
} from "lucide-react";
import { useCartStore, cartSubtotal } from "@/lib/cart-store";
import { formatPrice } from "@/lib/format";
import { buildWhatsAppLink, cartOrderMessage } from "@/lib/whatsapp";
import { emptyAddress, isLimaAddress, isAddressComplete, formatAddress } from "@/lib/address";
import ProductImage from "@/components/product/ProductImage";
import type { ShippingZone, DeliveryAddress } from "@/lib/types";

export default function CartDrawer({
  whatsapp,
  shippingZones,
}: {
  whatsapp: string;
  shippingZones: ShippingZone[];
}) {
  const isOpen = useCartStore((s) => s.isOpen);
  const close = useCartStore((s) => s.close);
  const items = useCartStore((s) => s.items);
  const updateQuantity = useCartStore((s) => s.updateQuantity);
  const removeItem = useCartStore((s) => s.removeItem);

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState<DeliveryAddress>(emptyAddress);
  const [zoneId, setZoneId] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function updateField<K extends keyof DeliveryAddress>(key: K, value: DeliveryAddress[K]) {
    setAddress((a) => ({ ...a, [key]: value }));
  }

  const subtotal = cartSubtotal(items);
  const zone = useMemo(() => shippingZones.find((z) => z.id === zoneId), [shippingZones, zoneId]);
  const shipping = zone?.price ?? 0;
  const total = subtotal + shipping;
  const withinLima = isLimaAddress(address);
  const addressComplete = isAddressComplete(address);
  const canCheckout = withinLima && Boolean(zoneId) && addressComplete;
  const formattedAddress = formatAddress(address);

  async function handleMercadoPago() {
    setError(null);
    if (!canCheckout) {
      setError("Completa tu dirección y elige tu zona de entrega para continuar.");
      return;
    }
    setLoading(true);
    try {
      const res = await fetch("/api/mercadopago/create-preference", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items: items.map((i) => ({
            productId: i.productId,
            slug: i.slug,
            name: i.name,
            price: i.price,
            image: i.image,
            quantity: i.quantity,
          })),
          customerName: name,
          customerPhone: phone,
          deliveryAddress: formattedAddress,
          shippingZoneId: zoneId,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "No se pudo iniciar el pago.");
      window.location.href = data.initPoint;
    } catch (e) {
      setError(e instanceof Error ? e.message : "Ocurrió un error inesperado.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <div
        className={`fixed inset-0 z-[60] bg-black/40 transition-opacity duration-300 ${
          isOpen ? "opacity-100" : "pointer-events-none opacity-0"
        }`}
        onClick={close}
      />
      <aside
        className={`fixed right-0 top-0 z-[70] flex h-full w-full max-w-md flex-col bg-ivory shadow-2xl transition-transform duration-300 ${
          isOpen ? "translate-x-0" : "translate-x-full"
        }`}
      >
        <div className="flex items-center justify-between border-b border-line px-5 py-4">
          <h2 className="font-display text-xl">Tu carrito</h2>
          <button
            onClick={close}
            className="flex h-9 w-9 items-center justify-center rounded-full hover:bg-blush"
            aria-label="Cerrar carrito"
          >
            <X size={20} />
          </button>
        </div>

        <div className="scrollbar-thin flex-1 overflow-y-auto px-5 py-4">
          {items.length === 0 ? (
            <p className="mt-10 text-center text-sm text-ink-soft">
              Tu carrito está vacío. ¡Explora la colección!
            </p>
          ) : (
            <>
              <ul className="flex flex-col gap-4">
                {items.map((item) => (
                  <li key={item.productId} className="flex gap-3">
                    <ProductImage
                      src={item.image}
                      name={item.name}
                      className="h-16 w-16 shrink-0 rounded-lg"
                    />
                    <div className="flex flex-1 flex-col gap-1">
                      <span className="text-sm font-medium capitalize text-ink">
                        {item.name.toLowerCase()}
                      </span>
                      <span className="text-xs text-ink-soft">{formatPrice(item.price)}</span>
                      <div className="mt-1 flex items-center gap-2">
                        <button
                          onClick={() => updateQuantity(item.productId, item.quantity - 1)}
                          className="flex h-6 w-6 items-center justify-center rounded-full border border-line hover:bg-blush"
                        >
                          <Minus size={12} />
                        </button>
                        <span className="w-5 text-center text-sm">{item.quantity}</span>
                        <button
                          onClick={() => updateQuantity(item.productId, item.quantity + 1)}
                          className="flex h-6 w-6 items-center justify-center rounded-full border border-line hover:bg-blush"
                        >
                          <Plus size={12} />
                        </button>
                        <button
                          onClick={() => removeItem(item.productId)}
                          className="ml-auto flex h-6 w-6 items-center justify-center rounded-full text-terracotta hover:bg-blush"
                          aria-label="Quitar"
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>

              <div className="mt-6 border-t border-line pt-4">
                <p className="mb-2.5 flex items-center gap-1.5 text-sm font-medium text-ink">
                  <MapPin size={15} className="text-gold-dark" /> Dirección de entrega
                </p>

                <div className="grid grid-cols-3 gap-2">
                  <input
                    value={address.street}
                    onChange={(e) => updateField("street", e.target.value)}
                    placeholder="Calle / Av."
                    className="col-span-2 rounded-lg border border-line bg-white px-3 py-2.5 text-sm outline-none focus:border-gold"
                  />
                  <input
                    value={address.number}
                    onChange={(e) => updateField("number", e.target.value)}
                    placeholder="Número"
                    className="rounded-lg border border-line bg-white px-3 py-2.5 text-sm outline-none focus:border-gold"
                  />
                </div>
                <input
                  value={address.unit}
                  onChange={(e) => updateField("unit", e.target.value)}
                  placeholder="Interior / Depto. (opcional)"
                  className="mt-2 w-full rounded-lg border border-line bg-white px-3 py-2.5 text-sm outline-none focus:border-gold"
                />
                <div className="mt-2 grid grid-cols-3 gap-2">
                  <input
                    value={address.district}
                    onChange={(e) => updateField("district", e.target.value)}
                    placeholder="Distrito"
                    className="rounded-lg border border-line bg-white px-3 py-2.5 text-sm outline-none focus:border-gold"
                  />
                  <input
                    value={address.city}
                    onChange={(e) => updateField("city", e.target.value)}
                    placeholder="Ciudad"
                    className="rounded-lg border border-line bg-white px-3 py-2.5 text-sm outline-none focus:border-gold"
                  />
                  <input
                    value={address.region}
                    onChange={(e) => updateField("region", e.target.value)}
                    placeholder="Departamento"
                    className="rounded-lg border border-line bg-white px-3 py-2.5 text-sm outline-none focus:border-gold"
                  />
                </div>

                {!withinLima && addressComplete ? (
                  <p className="mt-3 rounded-lg bg-blush px-3 py-2.5 text-xs leading-relaxed text-ink">
                    Por ahora los envíos fuera de Lima se coordinan directo por WhatsApp
                    (tarifa según destino). No se puede pagar en línea para esta dirección.
                  </p>
                ) : (
                  <select
                    value={zoneId}
                    onChange={(e) => setZoneId(e.target.value)}
                    className="mt-3 w-full rounded-lg border border-line bg-white px-3 py-2.5 text-sm outline-none focus:border-gold"
                  >
                    <option value="">Selecciona tu zona de reparto...</option>
                    {shippingZones.map((z) => (
                      <option key={z.id} value={z.id}>
                        {z.name} — {z.price === 0 ? "Gratis" : formatPrice(z.price)}
                      </option>
                    ))}
                  </select>
                )}
              </div>
            </>
          )}
        </div>

        {items.length > 0 && (
          <div className="border-t border-line px-5 py-4">
            <div className="mb-3 space-y-1">
              <div className="flex items-center justify-between text-sm text-ink-soft">
                <span>Subtotal</span>
                <span>{formatPrice(subtotal)}</span>
              </div>
              {withinLima && (
                <div className="flex items-center justify-between text-sm text-ink-soft">
                  <span>Envío{zone ? ` (${zone.name.split(",")[0]})` : ""}</span>
                  <span>{zoneId ? formatPrice(shipping) : "—"}</span>
                </div>
              )}
              <div className="flex items-center justify-between pt-1">
                <span className="text-sm font-medium text-ink">Total</span>
                <span className="font-display text-lg">
                  {withinLima ? formatPrice(total) : formatPrice(subtotal)}
                </span>
              </div>
            </div>

            <div className="mb-3 grid grid-cols-2 gap-2">
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Tu nombre"
                className="rounded-lg border border-line bg-white px-3 py-2 text-sm outline-none focus:border-gold"
              />
              <input
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="Tu celular"
                className="rounded-lg border border-line bg-white px-3 py-2 text-sm outline-none focus:border-gold"
              />
            </div>

            {error && <p className="mb-2 text-xs text-terracotta">{error}</p>}

            {withinLima && (
              <>
                <button
                  onClick={handleMercadoPago}
                  disabled={loading}
                  className="flex w-full items-center justify-center gap-2 rounded-full bg-ink py-3 text-sm font-semibold text-ivory shadow transition hover:bg-ink/90 active:scale-[0.98] disabled:opacity-60"
                >
                  {loading ? (
                    <Loader2 size={16} className="animate-spin" />
                  ) : (
                    <CreditCard size={16} />
                  )}
                  Pagar en línea con Mercado Pago
                </button>
                <p className="mt-1.5 text-center text-[11px] text-ink-soft">
                  Se agrega un pequeño cargo por procesamiento de pago, visible antes de
                  confirmar.
                </p>
              </>
            )}

            <a
              href={buildWhatsAppLink(
                whatsapp,
                cartOrderMessage(
                  items,
                  subtotal,
                  zone
                    ? { zoneName: zone.name, zonePrice: zone.price, address: formattedAddress }
                    : addressComplete
                      ? { zoneName: "", zonePrice: 0, address: formattedAddress }
                      : undefined
                )
              )}
              target="_blank"
              rel="noopener noreferrer"
              className={`flex w-full items-center justify-center gap-2 rounded-full border border-line bg-white py-3 text-sm font-semibold text-ink transition hover:border-[#25D366] hover:text-[#1DA851] active:scale-[0.98] ${
                withinLima ? "mt-2.5" : ""
              }`}
            >
              <MessageCircle size={16} /> Coordinar por WhatsApp (Yape / Plin)
            </a>
          </div>
        )}
      </aside>
    </>
  );
}
