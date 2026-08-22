import Link from "next/link";
import type { Category } from "@/lib/types";
import { Gem, Circle, Sparkle, Flame } from "lucide-react";

const ICONS: Record<string, typeof Gem> = {
  anillos: Circle,
  pulseras: Sparkle,
  aretes: Gem,
  "summer-sale": Flame,
};

export default function CategoryTiles({ categories }: { categories: Category[] }) {
  return (
    <section id="categorias" className="mx-auto max-w-6xl scroll-mt-20 px-4 py-14 sm:px-6">
      <div className="mb-8 flex items-end justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.25em] text-gold-dark">
            Categorías
          </p>
          <h2 className="mt-1 font-display text-3xl text-ink">Encuentra tu brillo</h2>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        {categories.map((cat) => {
          const Icon = ICONS[cat.slug] ?? Gem;
          const isSale = cat.slug === "summer-sale";
          return (
            <Link
              key={cat.id}
              href={`/categoria/${cat.slug}`}
              className={`group relative flex aspect-[4/5] flex-col items-center justify-center overflow-hidden rounded-2xl border transition-all duration-300 hover:-translate-y-1 hover:shadow-xl ${
                isSale
                  ? "border-terracotta/30 bg-gradient-to-br from-terracotta/10 to-blush"
                  : "border-line bg-gradient-to-br from-blush to-ivory-soft"
              }`}
            >
              <Icon
                size={34}
                strokeWidth={1.3}
                className={`mb-3 transition-transform duration-300 group-hover:scale-110 group-hover:-rotate-6 ${
                  isSale ? "text-terracotta" : "text-gold-dark"
                }`}
              />
              <span
                className={`font-display text-base capitalize sm:text-lg ${
                  isSale ? "text-terracotta" : "text-ink"
                }`}
              >
                {cat.name.toLowerCase()}
              </span>
              <span className="mt-1 text-[11px] uppercase tracking-wide text-ink-soft opacity-0 transition-opacity duration-300 group-hover:opacity-100">
                Ver colección →
              </span>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
