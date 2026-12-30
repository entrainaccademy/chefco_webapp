import Link from "next/link";

const sampleTestimonials = [
  "I found the ingredients I needed without digging through the site.",
  "The pack size and price were clear before I ordered.",
  "It was easy to browse spreads, syrups and kitchen supplies.",
];

const shoppingSteps = [
  { title: "Choose your ingredients", detail: "Packs and prices, all in one place.", href: "/products", action: "Browse products", icon: "bag" },
  { title: "Keep track", detail: "See your orders in your account.", href: "/account/orders", action: "View orders", icon: "receipt" },
  { title: "Talk to us", detail: "Questions about an item or order?", href: "/contact", action: "Get in touch", icon: "chat" },
];

function StepIcon({ name }: { name: string }) {
  return <svg viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    {name === "bag" && <><path d="M5 11h22l-2 17H7L5 11Z" /><path d="M11 12V8a5 5 0 0 1 10 0v4" /></>}
    {name === "receipt" && <><path d="M8 3h16v26l-4-2-4 2-4-2-4 2V3Z" /><path d="M12 10h8M12 15h8M12 20h5" /></>}
    {name === "chat" && <><path d="M4 6h24v17H13l-7 5v-5H4V6Z" /><path d="M10 14h12M10 18h8" /></>}
  </svg>;
}

export function HomeTrust() {
  return (
    <>
      <section className="home-benefits" aria-label="Shopping with Chefco">
        <div className="page-container">
          <div className="home-benefits-heading"><h2>From shelf to kitchen.</h2></div>
          <div className="home-benefits-grid">
            {shoppingSteps.map((step) => (
              <Link href={step.href} key={step.title} className="home-benefit">
                <span className="home-benefit-icon-new"><StepIcon name={step.icon} /></span>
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
