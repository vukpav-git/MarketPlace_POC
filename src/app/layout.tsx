import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowUpRight,
  Layers3,
  Monitor,
  Moon,
  Sun,
  UserRound,
} from "lucide-react";
import { accountProfile, marketplace } from "../lib/server";
import { Notifications } from "./notifications";
import { getTheme, selectTheme } from "./theme";
import { PublicNavigation } from "./public-navigation";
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
  const [theme, profile] = await Promise.all([getTheme(), accountProfile()]);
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
            <PublicNavigation showWorkspace={!profile} />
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
              {profile && (
                <Notifications
                  key={profile.id}
                  items={marketplace().activity(profile.id)}
                />
              )}
              {profile ? (
                <Link
                  href="/account"
                  className="button button-outline header-account"
                  aria-label="My account"
                  aria-describedby="header-account-status"
                >
                  <UserRound size={17} aria-hidden="true" />
                  <span className="header-account-copy">
                    <strong>My account</strong>
                    <span id="header-account-status" title={profile.name}>
                      Signed in as {profile.name}
                    </span>
                  </span>
                </Link>
              ) : (
                <Link
                  href="/account"
                  className="button button-primary header-button"
                >
                  Sign in
                </Link>
              )}
            </div>
          </div>
        </header>
        <main id="main" tabIndex={-1}>
          {children}
        </main>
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
