import Link from "next/link";
import { Gavel } from "lucide-react";
import {
  auctionIsOpen,
  money,
  type AuctionSummary,
  type Listing,
  type Profile,
  type SavedPaymentMethod,
} from "../lib/domain";
import { claimAuction, placeAuctionBid } from "./actions";
import { TestPaymentPicker } from "./test-payment-picker";
import { SubmitButton } from "./submit-button";

const deadline = new Intl.DateTimeFormat("en", {
  dateStyle: "medium",
  timeStyle: "short",
  timeZone: "UTC",
});

export function AuctionBooking({
  listing,
  auction,
  buyer,
  viewer,
  error,
  accepted,
  methods,
}: {
  listing: Listing;
  auction: AuctionSummary;
  buyer?: Profile;
  viewer?: { leading: boolean; order: string | null };
  error?: string;
  accepted: boolean;
  methods: SavedPaymentMethod[];
}) {
  const open = auctionIsOpen(auction);
  const owner = buyer?.id === listing.seller;
  const nextBid =
    auction.highestBid === null ? listing.price : auction.highestBid + 1;
  return (
    <>
      <div className="flex flex-wrap items-center gap-2">
        <p className="eyebrow mb-0!">
          <Gavel size={16} className="inline" aria-hidden="true" /> Seven-day
          auction
        </p>
        <span className="pill">{open ? "Bidding open" : "Auction ended"}</span>
      </div>
      {auction.highestBid !== null && (
        <div className="mt-3">
          <p className="muted">{open ? "Highest bid" : "Winning bid"}</p>
          <p className="booking-price">{money(auction.highestBid)}</p>
        </div>
      )}
      <div className="mt-3 grid gap-1">
        <p className="muted">Minimum selling price</p>
        <p
          className={
            auction.highestBid === null ? "booking-price" : "font-bold"
          }
        >
          {money(listing.price)}
        </p>
        <p className="muted">
          {open ? "Closes " : "Closed "}
          <time dateTime={new Date(auction.endsAt).toISOString()}>
            {deadline.format(auction.endsAt)} UTC
          </time>
        </p>
        <p className="muted">
          {auction.bidCount} {auction.bidCount === 1 ? "bid" : "bids"} ·{" "}
          {listing.days} days delivery
          {listing.sessions > 0 ? " · " + listing.sessions + " sessions" : ""}
        </p>
      </div>
      {error && (
        <p role="alert" className="alert error">
          {error.slice(0, 280)}
        </p>
      )}
      {accepted && (
        <p role="status" className="alert success">
          Your bid was accepted.
        </p>
      )}
      {open && viewer?.leading && (
        <p className="mt-3 font-bold">You have the highest bid.</p>
      )}
      {open && owner && (
        <p className="muted mt-3">
          This is your auction. Buyers can bid until the closing time.
        </p>
      )}
      {open && !owner && nextBid > 10000000 && (
        <p className="muted mt-3">The highest allowed bid has been reached.</p>
      )}
      {open && !owner && buyer && nextBid <= 10000000 && (
        <form
          action={placeAuctionBid}
          className="listing-form mt-4 grid-cols-1!"
        >
          <input type="hidden" name="id" value={listing.id} />
          <label>
            Your bid (USD)
            <input
              name="amount"
              type="number"
              min={(nextBid / 100).toFixed(2)}
              max="100000"
              step="0.01"
              required
            />
          </label>
          <SubmitButton
            className="button button-primary"
            pendingLabel="Placing bid…"
          >
            Place bid
          </SubmitButton>
        </form>
      )}
      {open && !buyer && nextBid <= 10000000 && (
        <Link
          className="button button-primary mt-4 w-full"
          href={
            "/workspace?returnTo=" +
            encodeURIComponent("/services/" + listing.id)
          }
        >
          Choose a demo buyer
        </Link>
      )}
      {!open && auction.highestBid === null && (
        <p className="muted mt-3">No bids were placed.</p>
      )}
      {!open && viewer?.leading && (
        <div className="mt-4">
          <p className="font-bold">You won this auction.</p>
          {viewer.order ? (
            <Link
              className="text-link mt-2"
              href={"/workspace#order-" + viewer.order}
            >
              View order
            </Link>
          ) : (
            <form action={claimAuction} className="mt-2">
              <input type="hidden" name="id" value={listing.id} />
              <TestPaymentPicker methods={methods} />
              <SubmitButton
                className="button button-primary w-full"
                pendingLabel="Claiming auction…"
              >
                Claim with simulated payment
              </SubmitButton>
            </form>
          )}
        </div>
      )}
      {!open && !viewer?.leading && auction.highestBid !== null && (
        <p className="muted mt-3">
          {auction.claimed
            ? "The winning bid has been claimed."
            : "The service is reserved for the winning bidder."}
        </p>
      )}
      <p className="payment-note">
        Bidding does not charge you. The winner uses simulated checkout.
      </p>
    </>
  );
}
