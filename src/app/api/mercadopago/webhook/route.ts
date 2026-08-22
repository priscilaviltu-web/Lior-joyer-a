import { NextResponse } from "next/server";
import { getMercadoPagoPayment } from "@/lib/mercadopago";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createServiceRoleClient } from "@/lib/supabase/server";

const STATUS_MAP: Record<string, string> = {
  approved: "approved",
  rejected: "rejected",
  cancelled: "cancelled",
  refunded: "rejected",
  pending: "pending",
  in_process: "pending",
};

// Mercado Pago llama a esta URL cuando cambia el estado de un pago.
// Configúrala como "notification_url" (ya se envía automáticamente al crear
// la preferencia) y opcionalmente regístrala también en el panel de MP.
export async function POST(request: Request) {
  try {
    const url = new URL(request.url);
    const topic = url.searchParams.get("topic") || url.searchParams.get("type");
    const paymentId = url.searchParams.get("data.id") || url.searchParams.get("id");

    if (topic !== "payment" || !paymentId) {
      return NextResponse.json({ received: true });
    }

    const payment = await getMercadoPagoPayment(paymentId);
    const externalReference = payment.external_reference;
    const status = STATUS_MAP[payment.status ?? ""] ?? "pending";

    if (isSupabaseConfigured && externalReference) {
      const supabase = createServiceRoleClient();
      await supabase
        .from("orders")
        .update({ status, mp_payment_id: String(paymentId) })
        .eq("id", externalReference);
    }

    return NextResponse.json({ received: true });
  } catch (error) {
    console.error("mercadopago webhook error:", error);
    // Devolvemos 200 igual para que Mercado Pago no siga reintentando indefinidamente.
    return NextResponse.json({ received: true });
  }
}

export async function GET() {
  return NextResponse.json({ ok: true });
}
