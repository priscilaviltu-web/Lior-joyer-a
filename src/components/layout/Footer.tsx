import Link from "next/link";
import { ShieldCheck, Truck, Wallet, MessageCircle } from "lucide-react";
import type { SiteSettings } from "@/lib/types";
import { getFaqs } from "@/lib/data";
import FaqAccordion from "./FaqAccordion";
import InstagramIcon from "@/components/ui/InstagramIcon";
import { buildWhatsAppLink, CUSTOM_ORDER_MESSAGE } from "@/lib/whatsapp";

const BADGE_ICONS = [ShieldCheck, Truck, Wallet];

export default async function Footer({ settings }: { settings: SiteSettings }) {
  const faqs = await getFaqs();

  return (
    <footer className="mt-16 border-t border-line bg-ivory-soft">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <div className="grid gap-3 sm:grid-cols-3">
          {settings.badges.map((badge, i) => {
            const Icon = BADGE_ICONS[i % BADGE_ICONS.length];
            return (
              <div
                key={badge}
                className="flex items-center gap-3 rounded-xl border border-line bg-white/70 px-4 py-3.5"
              >
                <Icon size={20} className="shrink-0 text-gold-dark" />
                <span className="text-sm font-medium text-ink">{badge}</span>
              </div>
            );
          })}
        </div>

        <div className="mt-12 grid gap-10 lg:grid-cols-[1.1fr_1.4fr]">
          <div>
            <h2 className="font-display text-2xl text-ink">Preguntas frecuentes</h2>
            <p className="mt-2 text-sm text-ink-soft">
              ¿Tienes otra duda? Escríbenos y te respondemos al toque.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <a
                href={buildWhatsAppLink(settings.whatsapp, CUSTOM_ORDER_MESSAGE)}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 rounded-full bg-[#25D366] px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:brightness-105 active:scale-95"
              >
                <MessageCircle size={16} /> WhatsApp
              </a>
              <a
                href={settings.instagram}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 rounded-full border border-line bg-white px-4 py-2.5 text-sm font-semibold text-ink transition hover:border-gold active:scale-95"
              >
                <InstagramIcon size={16} /> {settings.instagram_handle}
              </a>
            </div>
          </div>
          <FaqAccordion faqs={faqs} />
        </div>

        <div className="mt-12 flex flex-col items-center gap-3 border-t border-line pt-6 text-xs text-ink-soft sm:flex-row sm:justify-between">
          <p>
            © {new Date().getFullYear()} {settings.brand_name}. Todos los derechos
            reservados.
          </p>
          <Link href="/admin" className="text-ink-soft/70 transition hover:text-gold-dark">
            Acceso administrador
          </Link>
        </div>
      </div>
    </footer>
  );
}
