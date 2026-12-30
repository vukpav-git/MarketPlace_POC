import Link from "next/link";
import {
  ArrowUpRight,
  BriefcaseBusiness,
  CreditCard,
  Layers,
  Plus,
  Store,
} from "lucide-react";
import { redirect } from "next/navigation";
import { auctionIsOpen, money, plans } from "../../../lib/domain";
import { marketplace, persona } from "../../../lib/server";
import { withMarketplaceReturn } from "../../../lib/service-return";
import { OfferRows } from "../offer-rows";
import { displayDate, SaleRows } from "./commerce";
import "./selling.css";

export const metadata = { title: "Seller dashboard" };

export default async function Selling({
  searchParams,
}: {
  searchParams: Promise<{ notice?: string; error?: string }>;
}) {
  const actor = await persona();
  if (!actor)
    redirect(withMarketplaceReturn("/workspace", "/workspace/selling"));
  const { notice, error } = await searchParams;
  const db = marketplace();
  const orders = db.salesHistory(actor.id);
  const listings = db.sellerListings(actor.id);
  const active = listings.filter(
    (item) =>
      item.state === "published" &&
      (!item.auction || auctionIsOpen(item.auction)),
  ).length;
  const sold = orders.filter((order) => order.status !== "cancelled");
  const share = sold.reduce((sum, order) => sum + order.sellerAmount, 0);
  const plan = plans[actor.plan];
  const latestTerm = db
    .sellerPlanReceipts(actor.id)
    .find((receipt) => !receipt.demo);
  const termEnd = latestTerm?.plan === actor.plan ? latestTerm.endsAt : null;
  const publicProfile = db.sellerProfileDetails(actor.id)?.isPublic;
  return (
    <div className="frame interior commerce seller-dashboard">
      <header className="seller-dashboard-heading">
        <div>
          <p className="eyebrow">{actor.name}</p>
          <h1>Seller dashboard</h1>
          <p className="lead">Manage your offers, sales, and plan.</p>
        </div>
        <Link className="button button-primary" href="/workspace/new">
          <Plus size={18} aria-hidden="true" /> Post an offer
        </Link>
      </header>
      {error && (
        <p role="alert" className="alert error">
          {error.slice(0, 280)}
        </p>
      )}
      {notice === "listing" && (
        <p role="status" className="alert success">
          Listing availability updated.
        </p>
      )}
      <dl className="seller-dashboard-stats" aria-label="Selling overview">
        <div>
          <Layers size={20} aria-hidden="true" />
          <dt>Active offers</dt>
          <dd>
            {active} <span>/ {plan.quota}</span>
          </dd>
        </div>
        <div>
          <BriefcaseBusiness size={20} aria-hidden="true" />
          <dt>Jobs sold</dt>
          <dd>{sold.length}</dd>
        </div>
        <div>
          <CreditCard size={20} aria-hidden="true" />
          <dt>Total seller share</dt>
          <dd>{money(share)}</dd>
        </div>
      </dl>
      <div className="seller-dashboard-grid">
        <div className="seller-dashboard-activity">
          <section
            id="offers"
            className="panel seller-dashboard-section"
            aria-labelledby="seller-offers-title"
          >
            <div className="section-head">
              <h2 id="seller-offers-title">My offers</h2>
              <Link
                className="text-link"
                href={
                  publicProfile
                    ? "/providers/" + actor.id
                    : "/workspace/profile"
                }
              >
                <Store size={16} aria-hidden="true" />
                {publicProfile ? "View storefront" : "Set up storefront"}
              </Link>
            </div>
            <OfferRows listings={listings} origin="seller-dashboard" />
          </section>
          <section
            className="panel seller-dashboard-section"
            aria-labelledby="recent-sales-title"
          >
            <div className="section-head">
              <h2 id="recent-sales-title">Recent sales</h2>
              <Link className="text-link" href="/workspace/selling/sales">
                Selling history <ArrowUpRight size={16} aria-hidden="true" />
              </Link>
            </div>
            <SaleRows orders={orders.slice(0, 3)} />
          </section>
        </div>
        <section
          className="panel seller-dashboard-plan"
          aria-labelledby="seller-plan-title"
        >
          <h2 id="seller-plan-title">Your plan</h2>
          <p className="seller-plan-name">{actor.plan}</p>
          <p className="muted">
            {plan.monthly
              ? money(plan.monthly * 100) + " for 30 days"
              : "Free tier"}
          </p>
          {termEnd && (
            <p className="muted">Term ends {displayDate(termEnd)} UTC</p>
          )}
          <dl className="seller-plan-limits">
            <div>
              <dt>Active offers</dt>
              <dd>
                {active} / {plan.quota}
              </dd>
            </div>
            <div>
              <dt>New offers per month</dt>
              <dd>{plan.quota}</dd>
            </div>
            <div>
              <dt>Commission on new orders</dt>
              <dd>{plan.commission}%</dd>
            </div>
          </dl>
          <Link
            className="button button-outline w-full"
            href="/workspace/selling/billing"
          >
            Plan &amp; billing <ArrowUpRight size={16} aria-hidden="true" />
          </Link>
        </section>
      </div>
    </div>
  );
}
