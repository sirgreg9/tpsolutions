import data from "@/data/products.json";

export type Product = {
  id: number;
  category: string;
  title: string;
  price: number;
  description: string;
  condition: string;
  location: string;
  image: string;
  stock?: number;
};

export const products = (data as Product[]).map((p) => ({ ...p, stock: p.stock ?? 20 }));

export const categories = Array.from(
  products.reduce((m, p) => m.set(p.category, (m.get(p.category) ?? 0) + 1), new Map<string, number>()).entries(),
)
  .sort((a, b) => b[1] - a[1])
  .map(([name, count]) => ({ name, count, slug: slugify(name) }));

export function slugify(s: string) {
  return s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

export function getProduct(id: number) {
  return products.find((p) => p.id === id);
}

export function getByCategory(slug: string) {
  return products.filter((p) => slugify(p.category) === slug);
}

export function related(p: Product, n = 4) {
  return products.filter((x) => x.category === p.category && x.id !== p.id).slice(0, n);
}

export function bestSellers(n = 8) {
  // Use mid-priced, in-stock-looking products as best sellers
  return [...products]
    .filter((p) => p.image && p.price > 0)
    .sort((a, b) => a.price - b.price)
    .slice(20, 20 + n);
}