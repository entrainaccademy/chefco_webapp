import Link from "next/link";
import Image from "next/image";
import { contact } from "@/lib/contact";
import { socials } from "@/lib/socials";

export function Footer() {
  return (
    <footer className="mt-16 mb-16 border-t border-[var(--border)] bg-[var(--section)] md:mb-0">
      <div className="page-container py-12">
        <div className="grid gap-10 sm:grid-cols-3 lg:grid-cols-4">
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

        <div className="mt-10 flex flex-col-reverse items-center gap-4 border-t border-[var(--border)] pt-6 sm:flex-row sm:justify-between">
          <p className="text-xs text-[var(--text-muted)]">&copy; Chefco. All rights reserved.</p>
          <div className="flex items-center gap-2">
            <SocialIcon href={socials.instagram} label="Instagram">
              <path d="M12 2c2.72 0 3.06.01 4.12.06 1.06.05 1.78.22 2.41.46.65.25 1.2.59 1.75 1.14.5.5.86 1.03 1.14 1.75.24.63.41 1.35.46 2.41C21.99 8.94 22 9.28 22 12s-.01 3.06-.06 4.12c-.05 1.06-.22 1.78-.46 2.41a4.7 4.7 0 0 1-1.14 1.75 4.7 4.7 0 0 1-1.75 1.14c-.63.24-1.35.41-2.41.46C15.06 21.99 14.72 22 12 22s-3.06-.01-4.12-.06c-1.06-.05-1.78-.22-2.41-.46a4.7 4.7 0 0 1-1.75-1.14 4.7 4.7 0 0 1-1.14-1.75c-.24-.63-.41-1.35-.46-2.41C2.01 15.06 2 14.72 2 12s.01-3.06.06-4.12c.05-1.06.22-1.78.46-2.41.25-.65.59-1.2 1.14-1.75A4.7 4.7 0 0 1 5.41 2.58c.63-.24 1.35-.41 2.41-.46C8.94 2.01 9.28 2 12 2Zm0 1.8c-2.67 0-2.99.01-4.04.06-.87.04-1.34.18-1.65.3-.42.16-.71.35-1.02.66-.31.31-.5.6-.66 1.02-.12.31-.26.78-.3 1.65C4.28 7.49 4.27 7.81 4.27 10.48v3.04c0 2.67.01 2.99.06 4.04.04.87.18 1.34.3 1.65.16.42.35.71.66 1.02.31.31.6.5 1.02.66.31.12.78.26 1.65.3 1.05.05 1.37.06 4.04.06s2.99-.01 4.04-.06c.87-.04 1.34-.18 1.65-.3.42-.16.71-.35 1.02-.66.31-.31.5-.6.66-1.02.12-.31.26-.78.3-1.65.05-1.05.06-1.37.06-4.04v-3.04c0-2.67-.01-2.99-.06-4.04-.04-.87-.18-1.34-.3-1.65a2.9 2.9 0 0 0-.66-1.02 2.9 2.9 0 0 0-1.02-.66c-.31-.12-.78-.26-1.65-.3C14.99 3.81 14.67 3.8 12 3.8Zm0 3.05a5.15 5.15 0 1 1 0 10.3 5.15 5.15 0 0 1 0-10.3Zm0 1.8a3.35 3.35 0 1 0 0 6.7 3.35 3.35 0 0 0 0-6.7Zm5.35-1.98a1.2 1.2 0 1 1-2.4 0 1.2 1.2 0 0 1 2.4 0Z" />
            </SocialIcon>
            <SocialIcon href={socials.facebook} label="Facebook">
              <path d="M13.5 21v-7.6h2.55l.38-2.96h-2.93V8.56c0-.86.24-1.44 1.47-1.44h1.57V4.47c-.27-.04-1.2-.12-2.28-.12-2.25 0-3.79 1.37-3.79 3.89v2.17H8v2.96h2.47V21h3.03Z" />
            </SocialIcon>
            <SocialIcon href={socials.google} label="Google">
              <path d="M21.6 12.23c0-.68-.06-1.32-.17-1.95H12v3.69h5.38a4.6 4.6 0 0 1-2 3.02v2.5h3.23c1.9-1.75 3-4.32 3-7.26Z" />
              <path d="M12 22c2.7 0 4.97-.9 6.62-2.44l-3.23-2.5c-.9.6-2.04.96-3.39.96-2.6 0-4.8-1.76-5.6-4.12H3.07v2.59A10 10 0 0 0 12 22Z" />
              <path d="M6.4 13.9A5.99 5.99 0 0 1 6.08 12c0-.66.11-1.3.32-1.9V7.51H3.07A10 10 0 0 0 2 12c0 1.61.39 3.14 1.07 4.49l3.33-2.59Z" />
              <path d="M12 5.98c1.47 0 2.79.5 3.82 1.5l2.87-2.87C16.96 2.99 14.7 2 12 2a10 10 0 0 0-8.93 5.51L6.4 10.1C7.2 7.74 9.4 5.98 12 5.98Z" />
            </SocialIcon>
            <SocialIcon href={socials.app} label="Chefco App">
              <rect x="7" y="2" width="10" height="20" rx="2" />
              <path d="M11 19h2" stroke="white" strokeWidth="1.5" strokeLinecap="round" />
            </SocialIcon>
          </div>
        </div>
      </div>
    </footer>
  );
}

function SocialIcon({ href, label, children }: { href: string; label: string; children: React.ReactNode }) {
  return (
    <a
      href={href}
      target={href === "#" ? undefined : "_blank"}
      rel="noopener noreferrer"
      aria-label={label}
      title={label}
      className="flex h-10 w-10 items-center justify-center rounded-full bg-white text-[var(--primary)] shadow-sm transition hover:bg-[var(--primary)] hover:text-white"
    >
      <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
        {children}
      </svg>
    </a>
  );
}
