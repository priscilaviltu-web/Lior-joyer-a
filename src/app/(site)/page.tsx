import Link from "next/link";
import { getCategories, getProducts, getSiteSettings } from "@/lib/data";
import Hero from "@/components/home/Hero";
import CategoryTiles from "@/components/home/CategoryTiles";
import TypeReveal from "@/components/home/TypeReveal";
import ProductCard from "@/components/product/ProductCard";

export default async function HomePage() {
  const [settings, categories, products] = await Promise.all([
    getSiteSettings(),
    getCategories(),
    getProducts(),
  ]);

  const featured = products.slice(0, 8);

  return (
    <>
      <Hero settings={settings} />
      <CategoryTiles categories={categories} />
      <TypeReveal />

      <section className="mx-auto max-w-6xl px-4 pb-16 sm:px-6">
        <div className="mb-8 flex items-end justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.25em] text-gold-dark">
              Recién llegadas
            </p>
            <h2 className="mt-1 font-display text-3xl text-ink">Piezas destacadas</h2>
          </div>
          <Link
            href="/categoria/anillos"
            className="hidden text-sm font-medium text-gold-dark hover:underline sm:inline"
          >
            Ver todo →
          </Link>
        </div>

        <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-3 sm:gap-5 lg:grid-cols-4">
          {featured.map((p) => (
            <ProductCard key={p.id} product={p} whatsapp={settings.whatsapp} />
          ))}
        </div>
      </section>
    </>
  );
}
