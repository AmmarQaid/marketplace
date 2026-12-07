// The six categories. `name` is what we store in the database,
// `slug` is what appears in the URL (e.g. /?category=gaming).
export const CATEGORIES = [
  { name: "Electronics", slug: "electronics" },
  { name: "Vehicles", slug: "vehicles" },
  { name: "Furniture", slug: "furniture" },
  { name: "Clothing & Accessories", slug: "clothing-accessories" },
  { name: "Gaming", slug: "gaming" },
  { name: "Sporting Goods", slug: "sporting-goods" },
] as const;

export type CategoryName = (typeof CATEGORIES)[number]["name"];

export function categoryFromSlug(slug: string | undefined) {
  return CATEGORIES.find((c) => c.slug === slug);
}

export function slugFromCategory(name: string) {
  return CATEGORIES.find((c) => c.name === name)?.slug;
}

export function isCategoryName(value: string): value is CategoryName {
  return CATEGORIES.some((c) => c.name === value);
}
