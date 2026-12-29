import { marketplace } from "../../../lib/server";
import { buyerAt, BuyerFrame } from "./buyer";

export const metadata = { title: "Buyer dashboard" };

export default async function BuyerDashboard() {
  const buyer = await buyerAt();
  const db = marketplace();
  const bids = db.auctionBids(buyer.id);
  const purchases = db.purchaseHistory(buyer.id);
  const reviews = db.buyerReviews(buyer.id);

  return (
    <BuyerFrame
      title="Buyer dashboard"
      subtitle={buyer.name + "’s marketplace activity"}
    >
      <h2>Activity at a glance</h2>
      <dl className="commerce-stats">
        <div>
          <dt>Open auctions bid on</dt>
          <dd>{bids.filter((bid) => bid.open).length}</dd>
        </div>
        <div>
          <dt>Total purchases</dt>
          <dd>{purchases.length}</dd>
        </div>
        <div>
          <dt>Reviews given</dt>
          <dd>{reviews.length}</dd>
        </div>
      </dl>
    </BuyerFrame>
  );
}
