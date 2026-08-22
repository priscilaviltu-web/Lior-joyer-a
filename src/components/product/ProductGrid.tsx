"use client";

import { useMemo, useState } from "react";
import { Search, SlidersHorizontal } from "lucide-react";
import type { Product } from "@/lib/types";
import ProductCard from "./ProductCard";

type SortKey = "default" | "price-asc" | "price-desc" | "name";

export default function ProductGrid({
  products,
  whatsapp,
}: {
  products: Product[];
  whatsapp: string;
}) {
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState<SortKey>("default");
  const [type, setType] = useState<string>("all");

  const types = useMemo(() => {
    const set = new Set(products.map((p) => p.type).filter(Boolean) as string[]);
    return Array.from(set);
  }, [products]);

  const filtered = useMemo(() => {
    let list = products.filter((p) =>
      p.name.toLowerCase().includes(query.toLowerCase())
    );
    if (type !== "all") list = list.filter((p) => p.type === type);

    switch (sort) {
      case "price-asc":
        list = [...list].sort((a, b) => a.price - b.price);
        break;
      case "price-desc":
        list = [...list].sort((a, b) => b.price - a.price);
        break;
      case "name":
        list = [...list].sort((a, b) => a.name.localeCompare(b.name));
        break;
    }
    return list;
  }, [products, query, sort, type]);

  return (
    <div>
      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full sm:max-w-xs">
          <Search
            size={16}
            className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-soft"
          />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Buscar en esta colección..."
            className="w-full rounded-full border border-line bg-white py-2.5 pl-10 pr-4 text-sm outline-none transition focus:border-gold"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {types.length > 0 && (
            <select
              value={type}
              onChange={(e) => setType(e.target.value)}
              className="rounded-full border border-line bg-white px-3.5 py-2 text-sm capitalize outline-none transition focus:border-gold"
            >
              <option value="all">Todos los tipos</option>
              {types.map((t) => (
                <option key={t} value={t} className="capitalize">
                  {t}
                </option>
              ))}
            </select>
          )}
          <div className="flex items-center gap-1.5 rounded-full border border-line bg-white px-3.5 py-2 text-sm">
            <SlidersHorizontal size={14} className="text-ink-soft" />
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value as SortKey)}
              className="bg-transparent outline-none"
            >
              <option value="default">Destacados</option>
              <option value="price-asc">Precio: menor a mayor</option>
              <option value="price-desc">Precio: mayor a menor</option>
              <option value="name">Nombre A-Z</option>
            </select>
          </div>
        </div>
      </div>

      {filtered.length === 0 ? (
        <p className="py-16 text-center text-ink-soft">
          No encontramos joyas que coincidan con tu búsqueda.
        </p>
      ) : (
        <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-3 sm:gap-5 lg:grid-cols-4">
          {filtered.map((p, i) => (
            <div
              key={p.id}
              className="animate-fade-up"
              style={{ animationDelay: `${Math.min(i, 12) * 40}ms` }}
            >
              <ProductCard product={p} whatsapp={whatsapp} />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
