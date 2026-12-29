import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, Layers3 } from "lucide-react";
import "@fontsource-variable/manrope";
import "@fontsource-variable/space-grotesk";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "Relay — Digital Services Marketplace",
    template: "%s | Relay",
  },
  description:
    "Find independent specialists for your next digital project in the Relay local marketplace demo.",
  robots: { index: false, follow: false },
};

function Brand() {
  return (
    <Link href="/" className="brand" aria-label="Relay home">
      <span className="brand-icon">
        <Layers3 size={20} />
      </span>
      relay<span className="brand-period">.</span>
    </Link>
  );
}

export default function Layout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>
        <a className="skip" href="#main">
          Skip to content
        </a>
        <header className="header">
          <div className="frame header-inner">
            <Brand />
            <nav className="nav" aria-label="Main navigation">
              <Link href="/#services">Explore</Link>
              <Link href="/plans">Seller plans</Link>
            </nav>
            <Link
              href="/workspace"
              className="button button-outline header-button"
            >
              Workspace <ArrowUpRight size={15} />
            </Link>
          </div>
        </header>
        <main id="main">{children}</main>
        <footer className="footer">
          <div className="frame footer-inner">
            <Brand />
            <p>Digital services marketplace · Local demo</p>
            <Link href="/plans">
              Seller plans <ArrowUpRight size={14} />
            </Link>
          </div>
        </footer>
      </body>
    </html>
  );
}
