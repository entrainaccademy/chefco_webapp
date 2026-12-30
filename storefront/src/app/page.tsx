import Image from "next/image";
import Link from "next/link";
import { API_URL, resolveAssetUrl } from "@/lib/api";
import { ProductCard } from "@/components/product-card";
import { HeroArtCarousel } from "@/components/hero-art-carousel";
import { PosterCarousel } from "@/components/poster-carousel";
import { HomeTrust } from "@/components/home-trust";
import { CategoryImage } from "@/components/category-image";
import { EmptyState } from "@/components/state";
import type { Category, Product } from "@/lib/types";
import { contact } from "@/lib/contact";
import { uniqueCategories } from "@/lib/unique-categories";

const categoryArtwork = [
  { name: "Savoury premixes", image: "/images/hero-savory-powders.png", search: "powder", pattern: /savour|savory|premix|broast|fried chicken|mayo|cheese powder/i },
  { name: "Mojito syrups", image: "/images/hero-syrups.png", search: "syrup", pattern: /syrup|mojito|drink|beverage/i },
  { name: "Dessert spreads", image: "/images/hero-spread.png", search: "spread", pattern: /spread|chocolate|pistachio/i },
  { name: "Pastry & dessert ingredients", image: "/images/hero-pastry.png", search: "kunafa", pattern: /pastry|baklava|kunafa|dough|sheet|dessert/i },
  { name: "Packaging materials", image: "/images/category-packaging.png", search: "packaging", pattern: /packag|material|container|box/i },
  { name: "PET cans", image: "/images/category-pet-cans.png", search: "PET", pattern: /pet|can|bottle/i },
];

function categoryImage(category: Category) {
  const fallback = categoryArtwork.find((art) => art.pattern.test(category.name))?.image ?? "/images/hero-spices.png";
  return { src: category.image ? resolveAssetUrl(category.image) : fallback, fallback, uploaded: Boolean(category.image) };
}

async function getProducts(): Promise<Product[]> {
  try {
    const res = await fetch(`${API_URL}/user/products`, { next: { revalidate: 5 } });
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
  const visibleCategories = uniqueCategories(categories);
  return (
    <div className="home-page">
      <section className="home-hero">
        <div className="page-container hero-grid">
          <div className="hero-copy">
            <h1><span>Syrups,</span><span>spreads,</span><span>premixes.</span></h1>
            <div className="hero-actions"><Link href="/products" className="btn btn-dark">Shop products</Link><Link href="/#categories" className="hero-text-link">Categories</Link></div>
          </div>
          <div className="hero-art"><HeroArtCarousel /></div>
        </div>
      </section>
      <section id="categories" className="page-container featured-category-section">
        <div className="section-heading"><h2>Categories</h2></div>
        <div className="featured-category-grid">
          {visibleCategories.length > 0 ? visibleCategories.map((category) => {
            const artwork = categoryImage(category);
            return (
              <Link key={category._id} href={`/products?category=${encodeURIComponent(category.slug)}`} className="featured-category-card">
                <span className="featured-category-image"><CategoryImage key={artwork.src} src={artwork.src} fallback={artwork.fallback} uploaded={artwork.uploaded} /></span>
                <span className="featured-category-name">{category.name}</span>
              </Link>
            );
          }) : categoryArtwork.map((category) => (
            <Link key={category.name} href={`/products?search=${encodeURIComponent(category.search)}`} className="featured-category-card">
              <span className="featured-category-image"><Image src={category.image} alt="" fill sizes="(max-width: 640px) 45vw, (max-width: 1024px) 30vw, 18vw" className="object-contain featured-category-art" /></span>
              <span className="featured-category-name">{category.name}</span>
            </Link>
          ))}
        </div>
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
          <div className="home-contact-actions"><a href={contact.phoneHref}>{contact.phoneDisplay}</a><Link href="/contact">Contact &amp; directions</Link></div>
        </div>
      </section>
    </div>
  );
}
