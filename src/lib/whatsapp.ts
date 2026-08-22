/** Builds a wa.me deep link with a pre-filled message. `phone` must be digits only, with country code (e.g. 51943050080). */
export function buildWhatsAppLink(phone: string, message: string): string {
  const digits = phone.replace(/\D/g, "");
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}

export function productOrderMessage(productName: string, price: number): string {
  return `Hola! Quiero pedir: ${productName} (S/ ${price.toFixed(2)}). ¿Está disponible?`;
}

export function cartOrderMessage(
  items: { name: string; quantity: number; price: number }[],
  subtotal: number,
  delivery?: { zoneName: string; zonePrice: number; address: string }
): string {
  const lines = items.map(
    (i) => `• ${i.quantity}x ${i.name} — S/ ${(i.price * i.quantity).toFixed(2)}`
  );
  const parts = [`Hola! Quiero hacer este pedido:`, "", lines.join("\n")];

  if (delivery?.zoneName) {
    parts.push(
      "",
      `Zona de entrega: ${delivery.zoneName} (S/ ${delivery.zonePrice.toFixed(2)})`
    );
  }
  if (delivery?.address) {
    parts.push(`Dirección: ${delivery.address}`);
  }

  const total = subtotal + (delivery?.zonePrice ?? 0);
  parts.push("", `Total: S/ ${total.toFixed(2)}`, "", "¿Me ayudas a coordinar el pago?");

  return parts.join("\n");
}

export const CUSTOM_ORDER_MESSAGE =
  "Hola! Quiero hacer un pedido personalizado / tengo una consulta sobre sus joyas.";
