import Link from "next/link";
import {
  ArrowLeft,
  ArrowUpRight,
  CreditCard,
  History,
  Layers3,
  Plus,
  Store,
} from "lucide-react";
import { redirect } from "next/navigation";
import { auctionIsOpen, money, plans } from "../../../lib/domain";
import { marketplace, persona } from "../../../lib/server";
import { SaleRows } from "./commerce";
import "./selling.css";

export const metadata = { title: "Seller dashboard" };

export default async function Selling() {
  const actor = await persona();
  if (!actor) redirect("/workspace");
  const db = marketplace();
  const orders = db.salesHistory(actor.id);
  const active = db
    .sellerListings(actor.id)
    .filter(
      (item) =>
        item.state === "published" &&
        (!item.auction || auctionIsOpen(item.auction)),
    );
  const sold = orders.filter((order) => order.status !== "cancelled");
  const share = sold.reduce((sum, order) => sum + order.sellerAmount, 0);
  const publicProfile = db.sellerProfileDetails(actor.id)?.isPublic;
  return (
    <div className="frame interior commerce">
      <Link className="text-link back" href="/workspace">
        <ArrowLeft size={16} /> Back to workspace
      </Link>
      <header className="commerce-hero">
        <div>
          <p className="eyebrow">{actor.name}</p>
          <h1>Seller dashboard</h1>
          <p>Manage what you sell, track orders, and update your plan.</p>
        </div>
        <Link className="button button-primary" href="/workspace/new">
          <Plus size={18} /> Post an offer
        </Link>
      </header>
      <dl className="commerce-stats" aria-label="Selling overview">
        <div>
          <dt>Active offers</dt>
          <dd>
            {active.length} / {plans[actor.plan].quota}
          </dd>
        </div>
        <div>
          <dt>Jobs sold</dt>
          <dd>{sold.length}</dd>
        </div>
        <div>
          <dt>Total seller share</dt>
          <dd>{money(share)}</dd>
        </div>
      </dl>
      <nav className="commerce-links" aria-label="Seller tools">
        <Link className="panel commerce-link" href="/workspace/selling/sales">
          <History size={23} />
          <span>Selling history</span>
          <ArrowUpRight size={17} />
        </Link>
        <Link className="panel commerce-link" href="/workspace/selling/billing">
          <CreditCard size={23} />
          <span>Plan &amp; billing</span>
          <ArrowUpRight size={17} />
        </Link>
        <Link className="panel commerce-link" href="/workspace#offers">
          <Layers3 size={23} />
          <span>Manage offers</span>
          <ArrowUpRight size={17} />
        </Link>
        <Link
          className="panel commerce-link"
          href={publicProfile ? "/providers/" + actor.id : "/workspace/profile"}
        >
          <Store size={23} />
          <span>{publicProfile ? "View storefront" : "Set up storefront"}</span>
          <ArrowUpRight size={17} />
        </Link>
      </nav>
      <section className="workspace-section">
        <div className="section-head">
          <h2>Recent sales</h2>
          <Link className="text-link" href="/workspace/selling/sales">
            View all sales <ArrowUpRight size={16} />
          </Link>
        </div>
        <SaleRows orders={orders.slice(0, 3)} />
      </section>
    </div>
  );
}
