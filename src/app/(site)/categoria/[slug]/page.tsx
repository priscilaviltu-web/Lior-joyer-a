import { notFound } from "next/navigation";
import { getCategories, getProducts, getSiteSettings } from "@/lib/data";
import ProductGrid from "@/components/product/ProductGrid";

export async function generateStaticParams() {
  const categories = await getCategories();
  return categories.map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const categories = await getCategories();
  const category = categories.find((c) => c.slug === slug);
  return { title: category ? `${category.name} — Lior Joyería` : "Lior Joyería" };
}

export default async function CategoryPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [categories, settings] = await Promise.all([getCategories(), getSiteSettings()]);
  const category = categories.find((c) => c.slug === slug);
  if (!category) notFound();

  const products = await getProducts({ categorySlug: slug });
  const isSale = slug === "summer-sale";

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <div className="mb-8 text-center">
        <p
          className={`text-xs font-semibold uppercase tracking-[0.25em] ${
            isSale ? "text-terracotta" : "text-gold-dark"
          }`}
        >
          Colección
        </p>
        <h1 className="mt-1 font-display text-4xl capitalize text-ink">
          {category.name.toLowerCase()}
        </h1>
        <p className="mt-2 text-sm text-ink-soft">
          {products.length} {products.length === 1 ? "joya disponible" : "joyas disponibles"}
        </p>
      </div>

      <ProductGrid products={products} whatsapp={settings.whatsapp} />
    </div>
  );
}
