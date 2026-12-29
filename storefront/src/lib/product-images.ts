import type { Product } from "./types";

const addedImages: Record<string, string> = {
  nutella: "/images/nutella-cutout.png",
  "pistachio spread": "/images/pistacchiospread.jpg",
  "hazelnut spread": "/images/hazelnutspread.jpg",
  "biscoff spread": "/images/Biscoffspread.jpg",
  "red chilli powder": "/images/powder.jpg",
};

export function getProductImages(product: Product): string[] {
  if (product.images.length > 0) return product.images;
  const matchingImage = addedImages[product.name.trim().toLowerCase()];
  return matchingImage ? [matchingImage] : [];
}

/** Same fallback, but for an order line item (which only has a name and one stored image). */
export function getOrderItemImage(item: { name: string; image?: string }): string | undefined {
  if (item.image) return item.image;
  return addedImages[item.name.trim().toLowerCase()];
}
