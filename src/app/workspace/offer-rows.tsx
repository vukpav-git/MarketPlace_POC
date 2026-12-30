import Link from "next/link";
import { auctionIsOpen, money, type Listing } from "../../lib/domain";
import { changeListingState } from "../actions";
import { SubmitButton } from "../submit-button";

const listingStates = {
  published: "Active",
  paused: "Paused",
  draft: "Draft",
  archived: "Archived",
};

function offerState(item: Listing, open: boolean): string {
  if (!item.auction || item.state !== "published") {
    return listingStates[item.state];
  }
  if (open) return "Auction open";
  return item.auction.claimed ? "Auction claimed" : "Auction ended";
}

export function OfferRows({
  listings,
  origin,
}: {
  listings: Listing[];
  origin?: "seller-dashboard";
}) {
  if (!listings.length)
    return (
      <p className="empty">
        You have no listings yet.{" "}
        <Link href="/workspace/new">Post an offer</Link>
      </p>
    );
  return (
    <div className="workspace-list offer-rows">
      {listings.map((item) => {
        const active = item.state === "published";
        const auction = item.auction;
        const open = Boolean(auction && auctionIsOpen(auction));
        const bid = auction?.highestBid;
        const amount = bid ?? item.price;
        const amountLabel = auction
          ? auction.highestBid === null
            ? "Minimum"
            : open
              ? "Highest bid"
              : "Winning bid"
          : undefined;
        return (
          <article className="panel order-row offer-row" key={item.id}>
            <div>
              <div className="row-meta">
                <span
                  className="pill"
                  data-status={auction && !open ? undefined : item.state}
                >
                  {offerState(item, open)}
                </span>
                <span>{auction ? "Seven-day auction" : item.model}</span>
              </div>
              <h3>
                {item.state === "archived" ? (
                  item.title
                ) : (
                  <Link className="offer-title" href={"/services/" + item.id}>
                    {item.title}
                  </Link>
                )}
              </h3>
            </div>
            <div className="row-value">
              {amountLabel && (
                <small className="muted block">{amountLabel}</small>
              )}
              <strong>{money(amount)}</strong>
            </div>
            {!auction && item.state !== "archived" && (
              <form action={changeListingState} className="row-actions">
                <input type="hidden" name="id" value={item.id} />
                <input
                  type="hidden"
                  name="state"
                  value={active ? "paused" : "published"}
                />
                {origin && <input type="hidden" name="origin" value={origin} />}
                <SubmitButton
                  className="button button-outline"
                  pendingLabel="Updating…"
                >
                  {active
                    ? "Pause"
                    : item.state === "draft"
                      ? "Publish draft"
                      : "Reactivate"}
                </SubmitButton>
              </form>
            )}
          </article>
        );
      })}
    </div>
  );
}
