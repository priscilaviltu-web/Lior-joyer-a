import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createClient } from "@/lib/supabase/server";
import NotConfiguredNotice from "@/components/admin/NotConfiguredNotice";
import OrdersTable from "@/components/admin/OrdersTable";
import type { Order } from "@/lib/types";

export default async function AdminOrdersPage() {
  if (!isSupabaseConfigured) {
    return (
      <div>
        <h1 className="mb-6 font-display text-2xl text-ink">Pedidos</h1>
        <NotConfiguredNotice />
      </div>
    );
  }

  const supabase = await createClient();
  const { data: orders } = await supabase
    .from("orders")
    .select("*")
    .order("created_at", { ascending: false });

  return (
    <div>
      <h1 className="mb-6 font-display text-2xl text-ink">Pedidos con Mercado Pago</h1>
      <OrdersTable orders={(orders as Order[]) ?? []} />
    </div>
  );
}
