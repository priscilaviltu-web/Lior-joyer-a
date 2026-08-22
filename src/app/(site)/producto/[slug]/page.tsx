import { notFound } from "next/navigation";
import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import { getProductBySlug, getProducts, getSiteSettings } from "@/lib/data";
import ProductGallery from "@/components/product/ProductGallery";
import ProductDetailActions from "@/components/product/ProductDetailActions";
import ProductCard from "@/components/product/ProductCard";
import { formatPrice } from "@/lib/format";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  return { title: product ? `${product.name} — Lior Joyería` : "Lior Joyería" };
}

export default async function ProductPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [product, settings] = await Promise.all([getProductBySlug(slug), getSiteSettings()]);
  if (!product || !product.active) notFound();

  const related = (await getProducts({ categorySlug: product.category }))
    .filter((p) => p.id !== product.id)
    .slice(0, 4);

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <Link
        href={`/categoria/${product.category}`}
        className="mb-6 inline-flex items-center gap-1 text-sm text-ink-soft transition hover:text-gold-dark"
      >
        <ChevronLeft size={16} /> Volver a la colección
      </Link>

      <div className="grid gap-10 lg:grid-cols-2">
        <ProductGallery images={product.images} name={product.name} />

        <div className="flex flex-col justify-center">
          {product.on_sale && (
            <span className="mb-3 inline-flex w-fit items-center rounded-full bg-terracotta px-3 py-1 text-xs font-semibold uppercase tracking-wider text-white">
              Summer Sale
            </span>
          )}
          <h1 className="font-display text-3xl capitalize text-ink sm:text-4xl">
            {product.name.toLowerCase()}
          </h1>
          <p className="mt-3 font-display text-2xl text-gold-dark">
            {formatPrice(product.price)}
          </p>

          <div className="mt-4 flex flex-wrap gap-2">
            {product.size_note && (
              <span className="rounded-full border border-line bg-white px-3 py-1 text-xs text-ink-soft">
                {product.size_note}
              </span>
            )}
            {product.variant && (
              <span className="rounded-full border border-gold-light bg-blush px-3 py-1 text-xs text-gold-dark">
                {product.variant}
              </span>
            )}
          </div>

          <p className="mt-6 max-w-md text-sm leading-relaxed text-ink-soft">
            {product.description ||
              "Joyería de acero quirúrgico: no pierde su color, resiste el agua y el uso diario. Elegante, ligera y hecha para durar."}
          </p>

          <ProductDetailActions product={product} whatsapp={settings.whatsapp} />
        </div>
      </div>

      {related.length > 0 && (
        <div className="mt-20">
          <h2 className="mb-6 font-display text-2xl text-ink">También te puede gustar</h2>
          <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-4">
            {related.map((p) => (
              <ProductCard key={p.id} product={p} whatsapp={settings.whatsapp} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
