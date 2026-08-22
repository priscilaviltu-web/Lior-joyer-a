import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import CartDrawer from "@/components/cart/CartDrawer";
import WhatsAppFloatingButton from "@/components/whatsapp/WhatsAppFloatingButton";
import { getSiteSettings, getShippingZones } from "@/lib/data";

export default async function SiteLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [settings, shippingZones] = await Promise.all([
    getSiteSettings(),
    getShippingZones(),
  ]);

  return (
    <>
      <Header settings={settings} />
      <main className="flex-1">{children}</main>
      <Footer settings={settings} />
      <CartDrawer whatsapp={settings.whatsapp} shippingZones={shippingZones} />
      <WhatsAppFloatingButton phone={settings.whatsapp} />
    </>
  );
}
