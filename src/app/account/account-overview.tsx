import Link from "next/link";
import { ArrowRight, ShoppingBag, Store, UserRound } from "lucide-react";
import { auctionIsOpen, type Profile } from "../../lib/domain";
import { marketplace } from "../../lib/server";
import { SubmitButton } from "../submit-button";
import { WorkspaceShell } from "../workspace-shell";
import { signOutAccount } from "./actions";
import "./account-overview.css";

const buyingLinks = [
  { href: "/workspace/buying/purchases", label: "Purchase history" },
  { href: "/workspace/buying/bids", label: "My bids" },
  { href: "/workspace/buying/reviews", label: "My reviews" },
  { href: "/workspace/buying/payments", label: "Payment methods" },
];

const sellingLinks = [
  { href: "/workspace#offers", label: "Manage offers" },
  { href: "/workspace/selling/sales", label: "Sales history" },
  { href: "/workspace/selling/billing", label: "Plan and billing" },
  { href: "/workspace/profile", label: "Edit public profile" },
];

function AccountLinks({ links }: { links: { href: string; label: string }[] }) {
  return (
    <ul className="account-links">
      {links.map(({ href, label }) => (
        <li key={href}>
          <Link href={href} className="text-link">
            {label} <ArrowRight size={15} aria-hidden="true" />
          </Link>
        </li>
      ))}
    </ul>
  );
}

export function AccountOverview({
  profile,
  demo,
}: {
  profile: Profile;
  demo: boolean;
}) {
  const db = marketplace();
  const purchases = db.purchaseHistory(profile.id).length;
  const openBids = db.auctionBids(profile.id).filter((bid) => bid.open).length;
  const sales = db
    .salesHistory(profile.id)
    .filter((order) => order.status !== "cancelled").length;
  const activeOffers = db
    .sellerListings(profile.id)
    .filter(
      (offer) =>
        offer.state === "published" &&
        (!offer.auction || auctionIsOpen(offer.auction)),
    ).length;

  return (
    <WorkspaceShell>
      <div className="frame interior account-overview">
        <header className="section-head">
          <div>
            <h1>My account</h1>
            <p className="account-profile">
              <UserRound size={18} aria-hidden="true" /> {profile.name}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            {demo && (
              <Link
                className="button button-outline"
                href="/workspace#demo-profile"
              >
                Switch demo profile
              </Link>
            )}
            <form action={signOutAccount}>
              <SubmitButton
                className="button button-outline"
                pendingLabel="Signing out…"
              >
                Sign out
              </SubmitButton>
            </form>
          </div>
        </header>
        <nav className="account-shortcuts" aria-label="Account activity">
          <Link className="button button-outline" href="#buying">
            Buying
          </Link>
          <Link className="button button-outline" href="#selling">
            Selling
          </Link>
        </nav>
        <div className="account-sections">
          <section
            className="panel"
            id="buying"
            aria-labelledby="account-buying"
          >
            <h2 id="account-buying">
              <ShoppingBag size={21} aria-hidden="true" /> Buying
            </h2>
            <dl className="account-metrics">
              <div>
                <dt>Purchases</dt>
                <dd>{purchases}</dd>
              </div>
              <div>
                <dt>Open auctions bid on</dt>
                <dd>{openBids}</dd>
              </div>
            </dl>
            <Link className="button button-primary" href="/#services">
              Browse services <ArrowRight size={16} aria-hidden="true" />
            </Link>
            <AccountLinks links={buyingLinks} />
          </section>
          <section
            className="panel"
            id="selling"
            aria-labelledby="account-selling"
          >
            <h2 id="account-selling">
              <Store size={21} aria-hidden="true" /> Selling
            </h2>
            <dl className="account-metrics">
              <div>
                <dt>Active offers</dt>
                <dd>{activeOffers}</dd>
              </div>
              <div>
                <dt>Jobs sold</dt>
                <dd>{sales}</dd>
              </div>
            </dl>
            <Link className="button button-primary" href="/workspace/new">
              Post an offer <ArrowRight size={16} aria-hidden="true" />
            </Link>
            <AccountLinks links={sellingLinks} />
          </section>
        </div>
        {!demo && (
          <section
            className="panel account-tools"
            aria-labelledby="account-tools"
          >
            <h2 id="account-tools">Account tools</h2>
            <Link className="text-link" href="/account/tokens">
              Agent tokens <ArrowRight size={16} aria-hidden="true" />
            </Link>
          </section>
        )}
      </div>
    </WorkspaceShell>
  );
}
