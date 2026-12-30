import { Suspense } from "react";
import { notFound } from "next/navigation";
import { API_URL } from "@/lib/api";
import { AddToCartBox } from "@/components/add-to-cart-box";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { ProductGallery } from "@/components/product-gallery";
import { RelatedCarousel } from "@/components/related-carousel";
import { LoadingState } from "@/components/state";
import { formatMoney, formatPackSize } from "@/lib/money";
import { getProductImages } from "@/lib/product-images";
import type { Category, Product } from "@/lib/types";

async function getProduct(slug: string): Promise<Product | null> {
  const res = await fetch(`${API_URL}/user/products/${slug}`, { next: { revalidate: 5 } });
  if (!res.ok) return null;
  const data = await res.json();
  return data.product;
}

async function getRelated(categorySlugOrId: string, excludeId: string): Promise<Product[]> {
  const res = await fetch(`${API_URL}/user/products?category=${categorySlugOrId}`, { next: { revalidate: 60 } });
  if (!res.ok) return [];
  const data = await res.json();
  return (data.products as Product[]).filter((p) => p._id !== excludeId).slice(0, 8);
}

export default function ProductDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  return (
    <Suspense fallback={<LoadingState />}>
      <ProductDetailContent params={params} />
    </Suspense>
  );
}

async function ProductDetailContent({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const product = await getProduct(slug);
  if (!product) notFound();

  const category = typeof product.category === "string" ? null : (product.category as Category);
  const related = category ? await getRelated(category.slug, product._id) : [];
  const pack = formatPackSize(product.packSize, product.packUnit);

  return (
    <div className="page-container product-detail-page">
      <Breadcrumbs
        items={[
          { label: "Home", href: "/" },
          { label: "Products", href: "/products" },
          ...(category ? [{ label: category.name, href: `/products?category=${category.slug}` }] : []),
          { label: product.name },
        ]}
      />

      <div className="product-detail-grid">
        <ProductGallery images={getProductImages(product)} name={product.name} />
        <div className="product-detail-info">
          {category && <p className="product-detail-category">{category.name}</p>}
          <h1>{product.name}</h1>
          {product.description && <p className="product-detail-description">{product.description}</p>}
          <p className="product-detail-price">{formatMoney(product.price)}</p>
          {pack && <div className="product-detail-pack"><span>Pack size</span><strong>{pack}</strong></div>}
          <p className="product-detail-stock">{product.stock > 0 ? `${product.stock} in stock` : "Out of stock"}</p>
          <AddToCartBox product={product} />
        </div>
      </div>

      {related.length > 0 && (
        <section className="product-related">
          <h2>You might also like</h2>
          <div className="mt-5">
            <RelatedCarousel products={related} />
          </div>
        </section>
      )}
    </div>
  );
}
