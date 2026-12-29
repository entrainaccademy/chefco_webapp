import Link from "next/link";

const sampleTestimonials = [
  "I found the ingredients I needed without digging through the site.",
  "The pack size and price were clear before I ordered.",
  "It was easy to browse spreads, syrups and kitchen supplies.",
];

const shoppingSteps = [
  { number: "01", title: "Choose your ingredients", detail: "Packs and prices, all in one place.", href: "/products", action: "Browse products" },
  { number: "02", title: "Keep track", detail: "See your orders in your account.", href: "/account/orders", action: "View orders" },
  { number: "03", title: "Talk to us", detail: "Questions about an item or order?", href: "/contact", action: "Get in touch" },
];

export function HomeTrust() {
  return (
    <>
      <section className="home-benefits" aria-label="Shopping with Chefco">
        <div className="page-container">
          <div className="home-benefits-heading"><h2>From shelf to kitchen.</h2></div>
          <div className="home-benefits-grid">
            {shoppingSteps.map((step) => (
              <Link href={step.href} key={step.number} className="home-benefit">
                <span className="home-benefit-number">{step.number}</span>
                <span className="home-benefit-body"><strong>{step.title}</strong><span>{step.detail}</span></span>
                <span className="home-benefit-action">{step.action}</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="home-testimonials page-container">
        <div className="home-testimonials-heading"><h2>What they say</h2><p>Sample testimonials</p></div>
        <div className="home-testimonials-grid">
          {sampleTestimonials.map((quote) => <blockquote key={quote} className="home-testimonial"><p>“{quote}”</p><footer>Sample review</footer></blockquote>)}
        </div>
      </section>
    </>
  );
}
