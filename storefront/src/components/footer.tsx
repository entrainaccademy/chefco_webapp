import Link from "next/link";
import Image from "next/image";
import { contact } from "@/lib/contact";

export function Footer() {
  return (
    <footer className="mt-16 mb-16 border-t border-[var(--border)] bg-[var(--section)] md:mb-0">
      <div className="page-container py-10">
        <div className="grid gap-8 sm:grid-cols-3 lg:grid-cols-4">
          <div>
            <Image src="/chefco-logo.jpeg" alt="Chefco Culinary Solutions" width={180} height={64} className="h-auto w-[180px] mix-blend-multiply" />
            <p className="mt-3 max-w-xs text-sm leading-6 text-[var(--text-muted)]">Culinary ingredients and packaging for your kitchen.</p>
          </div>

          <div className="flex flex-col gap-2 text-sm">
            <p className="font-semibold text-[var(--text-main)]">Shop</p>
            <Link href="/" className="text-[var(--text-muted)] hover:text-[var(--primary)]">Home</Link>
            <Link href="/products" className="text-[var(--text-muted)] hover:text-[var(--primary)]">Products</Link>
            <Link href="/help" className="text-[var(--text-muted)] hover:text-[var(--primary)]">Help &amp; Support</Link>
            <Link href="/about" className="text-[var(--text-muted)] hover:text-[var(--primary)]">About Us</Link>
            <Link href="/contact" className="text-[var(--text-muted)] hover:text-[var(--primary)]">Contact</Link>
          </div>
          <div className="flex flex-col gap-2 text-sm">
            <p className="font-semibold text-[var(--text-main)]">Get in touch</p>
            <a href={contact.phoneHref} className="text-[var(--text-muted)] hover:text-[var(--primary)]">{contact.phoneDisplay}</a>
            <a href={`mailto:${contact.email}`} className="break-all text-[var(--text-muted)] hover:text-[var(--primary)]">{contact.email}</a>
          </div>

          <div className="flex flex-col gap-2 text-sm">
            <p className="font-semibold text-[var(--text-main)]">Policies</p>
            <Link href="/terms" className="text-[var(--text-muted)] hover:text-[var(--primary)]">Terms &amp; Conditions</Link>
            <Link href="/privacy" className="text-[var(--text-muted)] hover:text-[var(--primary)]">Privacy Policy</Link>
            <Link href="/shipping" className="text-[var(--text-muted)] hover:text-[var(--primary)]">Shipping Policy</Link>
            <Link href="/returns" className="text-[var(--text-muted)] hover:text-[var(--primary)]">Return &amp; Cancellation</Link>
          </div>
        </div>

        <p className="mt-8 text-xs text-[var(--text-muted)]">&copy; Chefco. All rights reserved.</p>
      </div>
    </footer>
  );
}
