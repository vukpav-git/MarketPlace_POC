import type { ReactNode } from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowRight, CreditCard, Gavel, Receipt, Star } from "lucide-react";
import { accountId, persona } from "../../../lib/server";
import { withMarketplaceReturn } from "../../../lib/service-return";
import "../selling/selling.css";
import "./buying.css";

export const buying = "/workspace/buying";

const destinations = [
  { href: buying + "/bids", label: "My bids", Icon: Gavel },
  { href: buying + "/purchases", label: "Purchase history", Icon: Receipt },
  { href: buying + "/reviews", label: "My reviews", Icon: Star },
  { href: buying + "/payments", label: "Payment methods", Icon: CreditCard },
];

export async function buyerAt(path = buying) {
  const buyer = await persona();
  if (!buyer) redirect(withMarketplaceReturn("/workspace", path));
  return buyer;
}

export async function BuyerFrame({
  title,
  path = buying,
  subtitle,
  children,
}: {
  title: string;
  path?: string;
  subtitle: string;
  children: ReactNode;
}) {
  const registered = Boolean(await accountId());
  return (
    <div className="frame interior commerce buying">
      <Link
        className="text-link back"
        href={
          registered
            ? "/account#buying"
            : path === buying
              ? "/workspace"
              : buying
        }
      >
        {registered
          ? "Back to account"
          : path === buying
            ? "Back to workspace"
            : "Back to buyer dashboard"}
      </Link>
      <header className="commerce-hero">
        <div>
          <h1>{title}</h1>
          <p>{subtitle}</p>
        </div>
        <Link className="button button-primary" href="/#services">
          Browse services <ArrowRight size={16} />
        </Link>
      </header>
      <nav className="commerce-links" aria-label="Buyer dashboard">
        {destinations.map(({ href, label, Icon }) => (
          <Link
            className="panel commerce-link"
            aria-current={href === path ? "page" : undefined}
            href={href}
            key={href}
          >
            <Icon size={20} aria-hidden="true" /> <span>{label}</span>{" "}
            <ArrowRight size={15} aria-hidden="true" />
          </Link>
        ))}
      </nav>
      <div className="workspace-section">{children}</div>
    </div>
  );
}

export function BuyerNotice({
  error,
  message,
}: {
  error?: string;
  message?: string;
}) {
  return (
    <>
      {error && (
        <p className="alert error" role="alert">
          {error.slice(0, 280)}
        </p>
      )}
      {message && (
        <p className="alert success" role="status">
          {message}
        </p>
      )}
    </>
  );
}
