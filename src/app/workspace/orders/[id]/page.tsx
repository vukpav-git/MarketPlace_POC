import Link from "next/link";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import { notFound, redirect } from "next/navigation";
import { money } from "../../../../lib/domain";
import { marketplace, persona } from "../../../../lib/server";
import { displayDate } from "../../selling/commerce";
import "../../selling/selling.css";

export const metadata = { title: "Order details" };
const paymentNames = {
  simulation: "Local simulation",
  auction: "Auction simulation",
  stripe: "Stripe test checkout",
  paypal: "PayPal Sandbox",
};

export default async function OrderPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const actor = await persona();
  if (!actor) redirect("/workspace");
  const { id } = await params;
  const order = marketplace().orderDetails(actor.id, id);
  if (!order) notFound();
  const selling = actor.id === order.seller;
  const listing = marketplace().listing(order.listing);
  return (
    <div className="frame interior commerce commerce-narrow">
      <Link
        className="text-link back"
        href={
          selling ? "/workspace/selling/sales" : "/workspace/buying/purchases"
        }
      >
        <ArrowLeft size={16} />{" "}
        {selling ? "Selling history" : "Back to purchases"}
      </Link>
      <p className="eyebrow">{selling ? "Sale details" : "Purchase details"}</p>
      <h1>{order.title}</h1>
      <p className="lead">
        Order <span className="break-all">{order.id}</span>
      </p>
      <section className="panel commerce-checkout">
        <div className="section-head">
          <h2>Order summary</h2>
          <span className="pill" data-status={order.status}>
            {order.status}
          </span>
        </div>
        <dl className="commerce-facts">
          <div>
            <dt>{selling ? "Buyer" : "Seller"}</dt>
            <dd>{selling ? order.buyerName : order.sellerName}</dd>
          </div>
          {order.placedAt !== null && (
            <div>
              <dt>Order date</dt>
              <dd>{displayDate(order.placedAt)} UTC</dd>
            </div>
          )}
          <div>
            <dt>Payment method</dt>
            <dd>
              {paymentNames[order.payment]}
              {!selling && order.paymentDisplay && (
                <> · {order.paymentDisplay}</>
              )}
            </dd>
          </div>
          <div>
            <dt>Agreed total</dt>
            <dd>{money(order.total)}</dd>
          </div>
          {selling && order.status !== "cancelled" && (
            <>
              <div>
                <dt>Platform fee</dt>
                <dd>{money(order.fee)}</dd>
              </div>
              <div>
                <dt>Seller share</dt>
                <dd>{money(order.sellerAmount)}</dd>
              </div>
            </>
          )}
          {order.sessions > 0 && (
            <div>
              <dt>Sessions completed</dt>
              <dd>
                {order.attended} of {order.sessions}
              </dd>
            </div>
          )}
        </dl>
        <div className="mt-4 flex flex-wrap gap-3">
          <Link
            className="button button-outline"
            href={"/workspace#order-" + id}
          >
            Manage order
          </Link>
          {listing?.state === "published" && (
            <Link className="text-link" href={"/services/" + order.listing}>
              View current offer <ArrowUpRight size={16} />
            </Link>
          )}
        </div>
      </section>
    </div>
  );
}
