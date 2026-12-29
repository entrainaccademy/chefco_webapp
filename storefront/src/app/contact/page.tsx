import type { Metadata } from "next";
import { contact, mapEmbedUrl, mapUrl } from "@/lib/contact";

export const metadata: Metadata = {
  title: "Contact Chefco | Manjeri",
  description: "Find Chefco in Manjeri or contact us by phone and email.",
};

export default function ContactPage() {
  return (
    <div className="contact-page">
      <section className="page-container contact-layout">
        <div className="contact-copy">
          <span className="contact-eyebrow">Contact Chefco</span>
          <h1>Find us in <em>Manjeri.</em></h1>
          <p className="contact-intro">Questions about products or an order? We&apos;re here to help.</p>
          <div className="contact-methods">
            <div><span>Call us</span><a href={contact.phoneHref}>{contact.phoneDisplay}</a></div>
            <div><span>Email us</span><a href={`mailto:${contact.email}`}>{contact.email}</a></div>
            <div><span>Visit us</span><address>{contact.address}</address></div>
          </div>
          <a className="contact-directions" href={mapUrl} target="_blank" rel="noopener noreferrer">Get directions <span aria-hidden="true">↗</span></a>
        </div>
        <div className="contact-map-wrap">
          <iframe title="Map showing Chefco location in Manjeri" src={mapEmbedUrl} loading="lazy" referrerPolicy="no-referrer-when-downgrade" allowFullScreen />
          <a href={mapUrl} target="_blank" rel="noopener noreferrer" className="contact-map-link">Open in Google Maps <span aria-hidden="true">↗</span></a>
        </div>
      </section>
    </div>
  );
}
