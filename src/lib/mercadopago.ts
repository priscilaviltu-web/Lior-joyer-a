import { MercadoPagoConfig, Preference, Payment } from "mercadopago";

export const isMercadoPagoConfigured = Boolean(process.env.MERCADOPAGO_ACCESS_TOKEN);

function getClient() {
  const accessToken = process.env.MERCADOPAGO_ACCESS_TOKEN;
  if (!accessToken) {
    throw new Error(
      "Mercado Pago no está configurado. Agrega MERCADOPAGO_ACCESS_TOKEN en tus variables de entorno."
    );
  }
  return new MercadoPagoConfig({ accessToken });
}

export type PreferenceItemInput = {
  id: string;
  title: string;
  quantity: number;
  unitPrice: number;
  imageUrl?: string | null;
};

export async function createMercadoPagoPreference(params: {
  items: PreferenceItemInput[];
  shipping?: { label: string; amount: number };
  surcharge: number;
  externalReference: string;
  payerName?: string;
  siteUrl: string;
}) {
  const client = getClient();
  const preference = new Preference(client);

  const items = params.items.map((item) => ({
    id: item.id,
    title: item.title,
    quantity: item.quantity,
    unit_price: Number(item.unitPrice.toFixed(2)),
    currency_id: "PEN",
    picture_url: item.imageUrl || undefined,
  }));

  if (params.shipping && params.shipping.amount > 0) {
    items.push({
      id: "shipping",
      title: params.shipping.label,
      quantity: 1,
      unit_price: Number(params.shipping.amount.toFixed(2)),
      currency_id: "PEN",
      picture_url: undefined,
    });
  }

  if (params.surcharge > 0) {
    items.push({
      id: "surcharge",
      title: "Cargo por procesamiento de pago (Mercado Pago)",
      quantity: 1,
      unit_price: Number(params.surcharge.toFixed(2)),
      currency_id: "PEN",
      picture_url: undefined,
    });
  }

  const result = await preference.create({
    body: {
      items,
      payer: params.payerName ? { name: params.payerName } : undefined,
      external_reference: params.externalReference,
      back_urls: {
        success: `${params.siteUrl}/checkout/exito`,
        failure: `${params.siteUrl}/checkout/error`,
        pending: `${params.siteUrl}/checkout/pendiente`,
      },
      // Mercado Pago solo acepta auto_return con back_urls públicas (https).
      // En desarrollo local (http://localhost) lo omitimos: el comprador
      // vuelve a la tienda con un botón en vez de redirección automática.
      ...(params.siteUrl.startsWith("https://") ? { auto_return: "approved" as const } : {}),
      notification_url: params.siteUrl.startsWith("https://")
        ? `${params.siteUrl}/api/mercadopago/webhook`
        : undefined,
    },
  });

  return result;
}

export async function getMercadoPagoPayment(paymentId: string) {
  const client = getClient();
  const payment = new Payment(client);
  return payment.get({ id: paymentId });
}
