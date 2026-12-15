import { z } from "zod";
import { product, type Product, type Listing } from "../shared/contracts";
import inventory from "./inventory.json";

export interface ProductSource {
  list(): Promise<Product[]>;
}
export const localSource: ProductSource = {
  async list() {
    return z.array(product).parse(inventory);
  },
};
const curated = [4, 1, 7, 2, 6];
export function select(
  products: Product[],
  filter: { q?: string; category?: string },
): Listing {
  const categories = [...new Set(products.map((p) => p.category))];
  const term = filter.q?.toLowerCase();
  if (term)
    return {
      categories,
      featured: [],
      items: products.filter((p) =>
        [p.title, p.description, p.category].some((value) =>
          value.toLowerCase().includes(term),
        ),
      ),
    };
  if (filter.category) {
    const ranked = products
      .filter((p) => p.category === filter.category)
      .sort((a, b) => b.rating - a.rating || a.id - b.id);
    return { categories, featured: ranked.slice(0, 1), items: ranked.slice(1) };
  }
  const featured = curated
    .map((id) => products.find((p) => p.id === id))
    .filter((p): p is Product => !!p);
  return {
    categories,
    featured,
    items: products.filter((p) => !curated.includes(p.id)),
  };
}
