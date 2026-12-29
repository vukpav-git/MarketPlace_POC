import { randomUUID } from "node:crypto";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  CalendarDays,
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
import { ServiceArt } from "../../catalog";
import { ServiceReviews } from "../../reviews";
import { AuctionBooking } from "../../auction";
import { withServiceReturn } from "../../../lib/service-return";
import { TestPaymentPicker } from "../../test-payment-picker";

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
    <div className="frame interior">
      <Link className="text-link back" href="/#services">
        <ArrowLeft size={16} /> Back to services
      </Link>
      <div className="detail-grid">
        <section className="detail">
          <span className="pill">{categories[item.category]}</span>
          <h1>{item.title}</h1>
          <Link
            className="seller-line profile-link"
            href={"/providers/" + item.seller}
          >
            <span className={`avatar tone-${item.category}`}>
              {item.initials}
            </span>
            {item.name} <ArrowRight size={15} />
          </Link>
          <ServiceArt listing={item} />
          <h2>About this service</h2>
          <p className="body-copy">{item.description}</p>
          <ServiceReviews listing={item} reviews={marketplace().reviews(id)} />
          {seller && (
            <div className="panel seller-panel">
              <h2>Meet {seller.name}</h2>
              <p>{seller.bio}</p>
              <Link className="text-link" href={"/providers/" + seller.id}>
                View profile <ArrowRight size={16} />
              </Link>
            </div>
          )}
        </section>
        <aside className="panel booking">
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
                  <CalendarDays size={18} /> {item.days} days delivery
                </li>
                <li>
                  <Layers size={18} />{" "}
                  {item.state === "paused"
                    ? "Paused by seller"
                    : item.available
                      ? `${item.available} ${item.available === 1 ? "opening" : "openings"} available`
                      : "Currently at capacity"}
                </li>
                {item.sessions > 0 && (
                  <li>
                    <CircleCheck size={18} /> {item.sessions} sessions included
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
                    <button
                      className="button button-primary w-full"
                      type="submit"
                    >
                      Simulate checkout <ArrowRight size={17} />
                    </button>
                  </form>
                ) : (
                  <Link
                    className="button button-primary w-full"
                    href={
                      "/workspace?returnTo=" +
                      encodeURIComponent("/services/" + item.id)
                    }
                  >
                    Choose a demo buyer <ArrowRight size={17} />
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
                        <button
                          className="button button-outline w-full"
                          type="submit"
                        >
                          {providerNames[provider]}
                        </button>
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
                <ShieldCheck size={16} /> Sandbox checkout and local simulation
                only.
              </p>
            </>
          )}
          {!buyer && (
            <div className="mt-2 flex flex-wrap gap-x-4 gap-y-2">
              <Link
                className="text-link"
                href={withServiceReturn(
                  "/account?mode=buyer",
                  "/services/" + item.id,
                )}
              >
                Create buyer account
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
      </div>
    </div>
  );
}
