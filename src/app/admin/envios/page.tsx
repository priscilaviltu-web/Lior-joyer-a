import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createClient } from "@/lib/supabase/server";
import NotConfiguredNotice from "@/components/admin/NotConfiguredNotice";
import ShippingZonesManager from "@/components/admin/ShippingZonesManager";
import type { ShippingZone } from "@/lib/types";

export default async function AdminShippingPage() {
  if (!isSupabaseConfigured) {
    return (
      <div>
        <h1 className="mb-6 font-display text-2xl text-ink">Zonas de envío</h1>
        <NotConfiguredNotice />
      </div>
    );
  }

  const supabase = await createClient();
  const { data: zones } = await supabase
    .from("shipping_zones")
    .select("*")
    .order("sort_order", { ascending: true });

  return (
    <div>
      <h1 className="mb-6 font-display text-2xl text-ink">Zonas de envío</h1>
      <ShippingZonesManager zones={(zones as ShippingZone[]) ?? []} />
    </div>
  );
}
