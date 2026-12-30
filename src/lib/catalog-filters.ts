import { categories, type Category } from "./domain";

export const catalogCategories = Object.keys(categories) as Category[];

export type CatalogFilters = {
  q: string;
  category: Category[];
  sort: "" | "price" | "recent";
};

export function readCatalogFilters({
  q,
  category,
  sort,
}: {
  q?: string | string[];
  category?: string | string[];
  sort?: string | string[];
}): CatalogFilters {
  const selected = Array.isArray(category) ? category : [category];
  return {
    q: typeof q === "string" ? q.slice(0, 120).trim() : "",
    category: catalogCategories.filter((key) => selected.includes(key)),
    sort: sort === "price" || sort === "recent" ? sort : "",
  };
}

export function catalogParams(filters: CatalogFilters) {
  const params = new URLSearchParams();
  if (filters.q.trim()) params.set("q", filters.q.trim());
  for (const category of filters.category) params.append("category", category);
  if (filters.sort) params.set("sort", filters.sort);
  return params;
}

export function catalogUrl(filters: CatalogFilters, hash = "") {
  const params = catalogParams(filters);
  return (params.size ? "/?" + params : "/") + hash;
}
