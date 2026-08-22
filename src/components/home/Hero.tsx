import Link from "next/link";
import { Sparkles } from "lucide-react";
import type { SiteSettings } from "@/lib/types";

export default function Hero({ settings }: { settings: SiteSettings }) {
  return (
    <section className="relative overflow-hidden bg-gradient-to-b from-blush via-ivory to-ivory">
      <div className="pointer-events-none absolute -top-24 right-[-10%] h-72 w-72 rounded-full bg-gold-light/40 blur-3xl" />
      <div className="pointer-events-none absolute bottom-[-4rem] left-[-6%] h-64 w-64 rounded-full bg-rose/20 blur-3xl" />

      <div className="relative mx-auto flex max-w-6xl flex-col items-center px-4 py-20 text-center sm:px-6 sm:py-28">
        <span className="animate-fade-up mb-5 inline-flex items-center gap-1.5 rounded-full border border-gold-light bg-white/70 px-4 py-1.5 text-xs font-medium uppercase tracking-[0.2em] text-gold-dark">
          <Sparkles size={13} /> Acero quirúrgico · No se oxida
        </span>
        <h1
          className="animate-fade-up max-w-2xl text-balance font-display text-4xl leading-[1.15] text-ink sm:text-6xl"
          style={{ animationDelay: "80ms" }}
        >
          {settings.tagline || "Brilla siempre, sin perder tu estilo"}
        </h1>
        <p
          className="animate-fade-up mt-5 max-w-xl text-balance text-sm leading-relaxed text-ink-soft sm:text-base"
          style={{ animationDelay: "160ms" }}
        >
          {settings.about}
        </p>
        <div
          className="animate-fade-up mt-8 flex flex-wrap items-center justify-center gap-3"
          style={{ animationDelay: "240ms" }}
        >
          <Link
            href="/categoria/anillos"
            className="rounded-full bg-ink px-7 py-3 text-sm font-semibold text-ivory shadow-md transition hover:-translate-y-0.5 hover:shadow-lg active:scale-95"
          >
            Ver colección
          </Link>
          <Link
            href="/categoria/summer-sale"
            className="rounded-full border border-terracotta/40 bg-white px-7 py-3 text-sm font-semibold text-terracotta shadow-sm transition hover:-translate-y-0.5 hover:bg-terracotta/5 active:scale-95"
          >
            Summer Sale
          </Link>
        </div>
      </div>
    </section>
  );
}
