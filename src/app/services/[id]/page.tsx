import { randomUUID } from "node:crypto";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  CalendarDays,
  ChevronRight,
  CircleCheck,
  Layers,
  ShieldCheck,
} from "lucide-react";
import { notFound } from "next/navigation";
import { categories, money } from "../../../lib/domain";
import { accountId, marketplace, persona } from "../../../lib/server";
import {
  providerConfig,
  providerNames,
  type Provider,
} from "../../../lib/sandbox";
import { startSandbox } from "../../payments/actions";
import { buyListing } from "../../actions";
import { categoryLink, ServiceArt } from "../../catalog";
import { ServiceRating, ServiceReviews } from "../../reviews";
import { AuctionBooking } from "../../auction";
import { withServiceReturn } from "../../../lib/service-return";
import { TestPaymentPicker } from "../../test-payment-picker";
import { SubmitButton } from "../../submit-button";
import "../public-detail.css";

export default async function ServicePage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ error?: string; notice?: string }>;
}) {
  const { id } = await params;
  const { error, notice } = await searchParams;
  const buyer = await persona();
  const account = await accountId();
  const config = providerConfig();
  const providers = (Object.keys(providerNames) as Provider[]).filter(
    (provider) => config[provider],
  );
  const item = marketplace().listing(id);
  if (!item || (item.state !== "published" && buyer?.id !== item.seller))
    notFound();
  const seller = marketplace().profile(item.seller);
  return (
    <div className="frame interior public-detail">
      <nav className="public-detail-trail" aria-label="Breadcrumb">
        <Link className="text-link" href="/#services">
          <ArrowLeft size={16} aria-hidden="true" /> Back to services
        </Link>
        <ChevronRight size={14} aria-hidden="true" />
        <Link href={categoryLink(item.category)}>
          {categories[item.category]}
        </Link>
      </nav>
      <div className="public-detail-grid">
        <header className="public-detail-heading">
          <h1>{item.title}</h1>
          <div className="public-detail-byline">
            <Link
              className="seller-line profile-link"
              href={"/providers/" + item.seller}
            >
              <span
                className={`avatar tone-${item.category}`}
                aria-hidden="true"
              >
                {item.initials}
              </span>
              {item.name} <ArrowRight size={15} aria-hidden="true" />
            </Link>
            <ServiceRating listing={item} />
          </div>
        </header>
        <aside
          className="panel public-detail-booking"
          aria-labelledby="booking-heading"
        >
          <h2 id="booking-heading">
            {item.auction ? "Auction details" : "Book this service"}
          </h2>
          {item.auction ? (
            <AuctionBooking
              listing={item}
              auction={item.auction}
              buyer={buyer}
              viewer={
                buyer
                  ? marketplace().auctionViewer(buyer.id, item.id)
                  : undefined
              }
              error={error}
              accepted={notice === "bid"}
              methods={buyer ? marketplace().paymentMethods(buyer.id) : []}
            />
          ) : (
            <>
              <p className="eyebrow">{item.model}</p>
              <p className="booking-price">{money(item.price)}</p>
              <p className="muted">Total service price in USD</p>
              <ul className="fact-list">
                <li>
                  <CalendarDays size={18} aria-hidden="true" /> {item.days} days
                  delivery
                </li>
                <li>
                  <Layers size={18} aria-hidden="true" />{" "}
                  {item.state === "paused"
                    ? "Paused by seller"
                    : item.available
                      ? `${item.available} ${item.available === 1 ? "opening" : "openings"} available`
                      : "Currently at capacity"}
                </li>
                {item.sessions > 0 && (
                  <li>
                    <CircleCheck size={18} aria-hidden="true" /> {item.sessions}{" "}
                    sessions included
                  </li>
                )}
              </ul>
              {error && (
                <p role="alert" className="alert error">
                  {error.slice(0, 280)}
                </p>
              )}
              {item.state === "published" &&
                item.available > 0 &&
                (buyer?.id === item.seller ? (
                  <p className="muted">This service belongs to your profile.</p>
                ) : buyer ? (
                  <form action={buyListing}>
                    <input type="hidden" name="id" value={item.id} />
                    <input type="hidden" name="key" value={randomUUID()} />
                    <TestPaymentPicker
                      methods={marketplace().paymentMethods(buyer.id)}
                    />
                    <SubmitButton
                      className="button button-primary w-full"
                      pendingLabel="Simulating checkout…"
                    >
                      Simulate checkout{" "}
                      <ArrowRight size={17} aria-hidden="true" />
                    </SubmitButton>
                  </form>
                ) : (
                  <Link
                    className="button button-primary w-full"
                    href={
                      "/workspace?returnTo=" +
                      encodeURIComponent("/services/" + item.id)
                    }
                  >
                    Choose a demo buyer{" "}
                    <ArrowRight size={17} aria-hidden="true" />
                  </Link>
                ))}
              {account &&
                item.seller !== account &&
                item.state === "published" &&
                item.available > 0 && (
                  <div className="mt-3 grid gap-2">
                    {providers.map((provider) => (
                      <form key={provider} action={startSandbox}>
                        <input type="hidden" name="id" value={item.id} />
                        <input type="hidden" name="key" value={randomUUID()} />
                        <input type="hidden" name="provider" value={provider} />
                        <SubmitButton
                          className="button button-outline w-full"
                          pendingLabel="Opening sandbox…"
                        >
                          {providerNames[provider]}
                        </SubmitButton>
                      </form>
                    ))}
                    {providers.length === 0 && (
                      <p className="muted">
                        Stripe and PayPal sandbox credentials are not
                        configured. Local simulation is available.
                      </p>
                    )}
                  </div>
                )}
              <p className="payment-note">
                <ShieldCheck size={16} aria-hidden="true" /> Sandbox checkout
                and local simulation only.
              </p>
            </>
          )}
          {!buyer && (
            <div className="mt-2 flex flex-wrap gap-x-4 gap-y-2">
              <Link
                className="text-link"
                href={withServiceReturn(
                  "/account?mode=register",
                  "/services/" + item.id,
                )}
              >
                Create an account
              </Link>
              <Link
                className="text-link"
                href={withServiceReturn("/account", "/services/" + item.id)}
              >
                Sign in
              </Link>
            </div>
          )}
        </aside>
        <div className="public-detail-content">
          <ServiceArt
            listing={item}
            sizes="(max-width: 760px) 94vw, (max-width: 1200px) 61vw, 800px"
          />
          <nav className="public-detail-sections" aria-label="Service sections">
            <a href="#service-overview">Overview</a>
            <a href="#reviews">Buyer reviews</a>
          </nav>
          <section
            id="service-overview"
            aria-labelledby="service-overview-heading"
          >
            <h2 id="service-overview-heading">About this service</h2>
            <p className="public-detail-description">{item.description}</p>
          </section>
          <ServiceReviews listing={item} reviews={marketplace().reviews(id)} />
          {seller && (
            <section
              className="panel seller-panel"
              aria-labelledby="service-seller-heading"
            >
              <h2 id="service-seller-heading">Meet {seller.name}</h2>
              {seller.bio && (
                <p className="public-detail-description">{seller.bio}</p>
              )}
              <Link className="text-link" href={"/providers/" + seller.id}>
                View profile <ArrowRight size={16} aria-hidden="true" />
              </Link>
            </section>
          )}
        </div>
      </div>
    </div>
  );
}
