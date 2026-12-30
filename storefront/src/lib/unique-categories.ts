import type { Category } from "./types";

export function uniqueCategories(categories: Category[]) {
  const seen = new Set<string>();
  return categories.filter((category) => {
    const name = category.name.trim().toLocaleLowerCase();
    if (seen.has(name)) return false;
    seen.add(name);
    return true;
  });
}
