import ClearCartOnMount from "@/components/checkout/ClearCartOnMount";
import CheckoutResult from "@/components/checkout/CheckoutResult";

export default function CheckoutPendingPage() {
  return (
    <>
      <ClearCartOnMount />
      <CheckoutResult
        variant="pending"
        title="Tu pago está en proceso"
        description="Mercado Pago está confirmando tu pago. Te avisaremos por WhatsApp en cuanto se acredite."
      />
    </>
  );
}
