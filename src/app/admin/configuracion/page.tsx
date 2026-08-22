import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createClient } from "@/lib/supabase/server";
import NotConfiguredNotice from "@/components/admin/NotConfiguredNotice";
import SettingsForm from "@/components/admin/SettingsForm";
import FaqManager from "@/components/admin/FaqManager";
import type { SiteSettings, Faq } from "@/lib/types";

export default async function AdminSettingsPage() {
  if (!isSupabaseConfigured) {
    return (
      <div>
        <h1 className="mb-6 font-display text-2xl text-ink">Configuración</h1>
        <NotConfiguredNotice />
      </div>
    );
  }

  const supabase = await createClient();
  const [{ data: settings }, { data: faqs }] = await Promise.all([
    supabase.from("site_settings").select("*").eq("id", 1).maybeSingle(),
    supabase.from("faqs").select("*").order("sort_order", { ascending: true }),
  ]);

  return (
    <div>
      <h1 className="mb-6 font-display text-2xl text-ink">Configuración del sitio</h1>
      <SettingsForm settings={settings as SiteSettings} />

      <h2 className="mb-4 mt-12 font-display text-xl text-ink">Preguntas frecuentes</h2>
      <FaqManager faqs={(faqs as Faq[]) ?? []} />
    </div>
  );
}
