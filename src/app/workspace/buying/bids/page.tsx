import Link from "next/link";
import { money, type BuyerBid } from "../../../../lib/domain";
import { marketplace } from "../../../../lib/server";
import { buyerAt, BuyerFrame, buying } from "../buyer";

export const metadata = { title: "My bids" };
const path = buying + "/bids";
const bidTime = new Intl.DateTimeFormat("en-US", {
  dateStyle: "medium",
  timeStyle: "short",
  timeZone: "UTC",
});

function status(bid: BuyerBid) {
  if (bid.open) return bid.leading ? "Highest bid" : "Outbid";
  if (!bid.leading) return "Auction ended";
  return bid.order ? "You won · Claimed" : "You won";
}

export default async function BuyerBids() {
  const buyer = await buyerAt(path);
  const db = marketplace();
  const bids = db.auctionBids(buyer.id);
  const history = Map.groupBy(
    db.buyerBidHistory(buyer.id),
    (entry) => entry.listing,
  );
  return (
    <BuyerFrame
      title="My bids"
      path={path}
      subtitle="Follow your auctions and claim the services you win."
    >
      {bids.length === 0 && (
        <p className="empty">
          Your bids will appear here when you enter an auction.
        </p>
      )}
      <div className="workspace-list">
        {bids.map((bid) => (
          <article
            className="panel order-row order-row--comparison"
            key={bid.listing}
          >
            <div>
              <span className="pill">{status(bid)}</span>
              <h2 className="text-lg">{bid.title}</h2>
              <p className="muted">
                {bid.open ? "Closes" : "Closed"}{" "}
                <time dateTime={new Date(bid.endsAt).toISOString()}>
                  {bidTime.format(bid.endsAt)} UTC
                </time>
              </p>
              <details className="buying-history">
                <summary>My bid history</summary>
                <ul>
                  {history.get(bid.listing)?.map((entry) => (
                    <li key={entry.amount}>
                      <strong>{money(entry.amount)}</strong> ·{" "}
                      {bidTime.format(entry.submitted)} UTC
                    </li>
                  ))}
                </ul>
              </details>
            </div>
            <dl className="row-value grid gap-1">
              <div>
                <dt className="muted">My highest bid</dt>
                <dd>
                  <strong>{money(bid.ownBid)}</strong>
                </dd>
              </div>
              <div>
                <dt className="muted">
                  {bid.open ? "Current highest" : "Winning bid"}
                </dt>
                <dd>
                  <strong>{money(bid.highestBid)}</strong>
                </dd>
              </div>
            </dl>
            <div className="row-actions">
              {bid.order && (
                <Link
                  className="button button-outline"
                  href={"/workspace/orders/" + bid.order}
                >
                  View order
                </Link>
              )}
              {bid.publicOffer && (
                <Link
                  className="button button-outline"
                  href={"/services/" + bid.listing}
                >
                  {!bid.open && bid.leading && !bid.order
                    ? "Claim win"
                    : "View auction"}
                </Link>
              )}
            </div>
          </article>
        ))}
      </div>
    </BuyerFrame>
  );
}
