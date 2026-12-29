import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, Layers3, Monitor, Moon, Sun } from "lucide-react";
import { getTheme, selectTheme } from "./theme";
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

export default async function Layout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const theme = await getTheme();
  const themeOptions = [
    { value: "system", label: "System", icon: Monitor },
    { value: "light", label: "Light", icon: Sun },
    { value: "dark", label: "Dark", icon: Moon },
  ];
  const ActiveIcon =
    theme === "light" ? Sun : theme === "dark" ? Moon : Monitor;
  return (
    <html lang="en" data-theme={theme}>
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
            <div className="header-actions">
              <details className="theme" key={theme}>
                <summary
                  className="button button-outline"
                  title="Color theme"
                  aria-label="Color theme"
                >
                  <ActiveIcon size={17} aria-hidden="true" />
                </summary>
                <form
                  className="theme-options"
                  action={selectTheme}
                  aria-label="Color theme options"
                >
                  {themeOptions.map(({ value, label, icon: Icon }) => (
                    <button
                      key={value}
                      type="submit"
                      name="theme"
                      value={value}
                      aria-pressed={theme === value}
                    >
                      <Icon size={16} aria-hidden="true" /> {label}
                    </button>
                  ))}
                </form>
              </details>
              <Link
                href="/workspace"
                className="button button-outline header-button"
              >
                Workspace <ArrowUpRight size={15} />
              </Link>
            </div>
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
