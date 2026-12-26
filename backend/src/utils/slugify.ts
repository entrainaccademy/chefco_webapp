export function slugify(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

/** Appends -2, -3, ... until `exists` reports the slug is free. */
export async function uniqueSlug(base: string, exists: (slug: string) => Promise<boolean>) {
  const root = slugify(base) || "item";
  let slug = root;
  let suffix = 2;

  while (await exists(slug)) {
    slug = `${root}-${suffix}`;
    suffix += 1;
  }

  return slug;
}
