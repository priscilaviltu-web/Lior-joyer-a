import ClearCartOnMount from "@/components/checkout/ClearCartOnMount";
import CheckoutResult from "@/components/checkout/CheckoutResult";

export default function CheckoutSuccessPage() {
  return (
    <>
      <ClearCartOnMount />
      <CheckoutResult
        variant="success"
        title="¡Pago confirmado!"
        description="Gracias por tu compra. Te escribiremos por WhatsApp para coordinar la entrega. Guarda el comprobante de Mercado Pago por si lo necesitas."
      />
    </>
  );
}
