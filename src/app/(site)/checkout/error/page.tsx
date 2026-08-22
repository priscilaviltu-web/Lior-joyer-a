import CheckoutResult from "@/components/checkout/CheckoutResult";

export default function CheckoutFailurePage() {
  return (
    <CheckoutResult
      variant="failure"
      title="El pago no se pudo completar"
      description="No te preocupes, tu carrito sigue guardado. Intenta de nuevo o coordina tu pedido por WhatsApp con Yape o Plin."
    />
  );
}
