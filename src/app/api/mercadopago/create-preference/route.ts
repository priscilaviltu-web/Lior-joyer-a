import { NextResponse } from "next/server";
import { z } from "zod";
import { createMercadoPagoPreference } from "@/lib/mercadopago";
import { getSiteSettings, getShippingZones } from "@/lib/data";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createServiceRoleClient } from "@/lib/supabase/server";
import { randomUUID } from "node:crypto";

const bodySchema = z.object({
  items: z
    .array(
      z.object({
        productId: z.string(),
        slug: z.string(),
        name: z.string(),
        price: z.number().positive(),
        image: z.string().nullable().optional(),
        quantity: z.number().int().positive(),
      })
    )
    .min(1),
  customerName: z.string().optional().default(""),
  customerPhone: z.string().optional().default(""),
  deliveryAddress: z.string().min(3, "Escribe tu dirección de entrega."),
  shippingZoneId: z.string().min(1, "Elige tu zona de entrega."),
});

export async function POST(request: Request) {
  try {
    const json = await request.json();
    const body = bodySchema.parse(json);

    const [settings, shippingZones] = await Promise.all([
      getSiteSettings(),
      getShippingZones(),
    ]);

    // El precio de la zona se toma siempre del servidor (nunca del cliente)
    // para que nadie pueda manipular el costo de envío.
    const zone = shippingZones.find((z) => z.id === body.shippingZoneId);
    if (!zone) {
      throw new Error("La zona de entrega seleccionada ya no está disponible.");
    }

    const subtotal = body.items.reduce((sum, i) => sum + i.price * i.quantity, 0);
    const shipping = zone.price;
    const surcharge = Number(
      (((subtotal + shipping) * settings.mp_surcharge_percent) / 100).toFixed(2)
    );
    const total = Number((subtotal + shipping + surcharge).toFixed(2));

    const orderId = randomUUID();

    if (isSupabaseConfigured) {
      const supabase = createServiceRoleClient();
      await supabase.from("orders").insert({
        id: orderId,
        status: "pending",
        customer_name: body.customerName,
        customer_phone: body.customerPhone,
        delivery_address: body.deliveryAddress,
        delivery_zone: zone.name,
        items: body.items,
        subtotal,
        shipping,
        surcharge,
        total,
      });
    }

    const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || new URL(request.url).origin;

    const preference = await createMercadoPagoPreference({
      items: body.items.map((i) => ({
        id: i.productId,
        title: i.name,
        quantity: i.quantity,
        unitPrice: i.price,
        imageUrl: i.image,
      })),
      shipping: { label: `Envío — ${zone.name}`, amount: shipping },
      surcharge,
      externalReference: orderId,
      payerName: body.customerName || undefined,
      siteUrl,
    });

    if (isSupabaseConfigured && preference.id) {
      const supabase = createServiceRoleClient();
      await supabase
        .from("orders")
        .update({ mp_preference_id: preference.id })
        .eq("id", orderId);
    }

    return NextResponse.json({
      initPoint: preference.init_point,
      orderId,
    });
  } catch (error) {
    console.error("create-preference error:", error);
    const message =
      error instanceof z.ZodError
        ? error.issues[0]?.message ?? "Revisa los datos del pedido."
        : error instanceof Error
          ? error.message
          : "No se pudo iniciar el pago con Mercado Pago.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
