import Image from "next/image";
import Link from "next/link";
import { API_URL, resolveAssetUrl } from "@/lib/api";
import { ProductCard } from "@/components/product-card";
import { HeroArtCarousel } from "@/components/hero-art-carousel";
import { PosterCarousel } from "@/components/poster-carousel";
import { HomeTrust } from "@/components/home-trust";
import { EmptyState } from "@/components/state";
import type { Category, Product } from "@/lib/types";
import { contact } from "@/lib/contact";

async function getProducts(): Promise<Product[]> {
  try {
    const res = await fetch(`${API_URL}/user/products`, { next: { revalidate: 60 } });
    if (!res.ok) return [];
    return (await res.json()).products ?? [];
  } catch { return []; }
}

async function getCategories(): Promise<Category[]> {
  try {
    const res = await fetch(`${API_URL}/user/categories`, { next: { revalidate: 60 } });
    if (!res.ok) return [];
    return (await res.json()).categories ?? [];
  } catch { return []; }
}

export default async function HomePage() {
  const [products, categories] = await Promise.all([getProducts(), getCategories()]);
  return (
    <div className="home-page">
      <section className="home-hero">
        <div className="page-container hero-grid">
          <div className="hero-copy">
            <h1>Stock your kitchen with <em>better flavour.</em></h1>
            <div className="hero-actions"><Link href="/products" className="btn btn-dark">Shop all products</Link><Link href="/#categories" className="hero-text-link">Browse categories</Link></div>
          </div>
          <div className="hero-art"><HeroArtCarousel /></div>
        </div>
      </section>
      <section id="categories" className="page-container featured-category-section">
        <div className="section-heading"><h2>Categories</h2></div>
        {categories.length === 0 ? (
          <EmptyState title="Categories coming soon" />
        ) : (
          <div className="featured-category-grid">
            {categories.map((category) => (
              <Link key={category._id} href={`/products?category=${category.slug}`} className="featured-category-card">
                <span className="featured-category-image">
                  {category.image && (
                    <Image src={resolveAssetUrl(category.image)} alt="" fill sizes="(max-width: 640px) 45vw, (max-width: 1024px) 30vw, 18vw" className="object-cover" />
                  )}
                </span>
                <span className="featured-category-name">{category.name}</span>
              </Link>
            ))}
          </div>
        )}
      </section>
      <PosterCarousel />
      <section className="home-shop-section page-container">
        <div className="section-heading"><h2>Shop products</h2><Link href="/products" className="section-link">View all</Link></div>
        {products.length === 0 ? <EmptyState title="Products coming soon" /> : <div className="home-product-grid">{products.slice(0, 4).map((product) => <ProductCard key={product._id} product={product} />)}</div>}
      </section>
      {products.length > 4 && <section className="page-container home-section more-section"><div className="section-heading"><h2>More products</h2><Link href="/products" className="section-link">View all</Link></div><div className="featured-grid">{products.slice(4, 12).map((product) => <ProductCard key={product._id} product={product} />)}</div></section>}
      <HomeTrust />
      <section className="home-contact">
        <div className="page-container home-contact-inner">
          <div><h2>We&apos;re in <em>Manjeri.</em></h2><p>{contact.address}</p></div>
          <div className="home-contact-actions"><a href={contact.phoneHref}>{contact.phoneDisplay}</a><Link href="/contact">Contact &amp; directions <span aria-hidden="true">↗</span></Link></div>
        </div>
      </section>
    </div>
  );
}
