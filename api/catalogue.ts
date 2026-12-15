import type { Product, Listing } from "../shared/contracts";
import selection from "./selection.json";

export interface ProductSource {
  list(): Promise<Product[]>;
}

function resolveSelection(products: Product[], ids: number[]) {
  return ids.map((id) => {
    const item = products.find((p) => p.id === id);
    if (!item) throw new Error("Missing selected product " + id);
    return item;
  });
}

export const categoriesOf = (products: Product[]) => [
  ...new Set(products.map((p) => p.category)),
];

export function select(
  products: Product[],
  filter: { q?: string; category?: string },
  picks = selection,
): Listing {
  const categories = categoriesOf(products);
  const term = filter.q?.toLowerCase();
  if (term)
    return {
      categories,
      featured: [],
      items: products.filter((p) =>
        [
          p.title + " " + p.category + " lamp",
          p.description,
          p.finish,
          p.placement,
        ].some((value) => value.toLowerCase().includes(term)),
      ),
    };
  if (filter.category) {
    const ranked = products
      .filter((p) => p.category === filter.category)
      .sort((a, b) => b.rating - a.rating || a.id - b.id);
    return { categories, featured: ranked.slice(0, 2), items: ranked.slice(2) };
  }
  if (picks.featured.length !== 5 || new Set(picks.featured).size !== 5)
    throw new Error("Choose five distinct featured IDs in selection.json");
  const spotlights = resolveSelection(products, picks.spotlights);
  if (spotlights.some((p) => !p.wide))
    throw new Error("Each spotlight needs a wide image");
  return {
    categories,
    featured: resolveSelection(products, picks.featured),
    spotlights,
    items: products.filter((p) => !picks.featured.includes(p.id)),
  };
}
