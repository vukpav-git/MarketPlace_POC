import Link from "next/link";
import { ArrowRight, Plus, Settings2 } from "lucide-react";
import {
  auctionIsOpen,
  demoProfiles,
  money,
  plans,
  type Order,
  type Profile,
} from "../../lib/domain";
import { accountId, marketplace, persona } from "../../lib/server";
import { changeListingState, changeOrder, choosePersona } from "../actions";
import { signOutAccount } from "../account/actions";
import { providerNames, reservationExpired } from "../../lib/sandbox";
import { withMarketplaceReturn } from "../../lib/service-return";

export const metadata = { title: "Workspace" };
const messages = {
  checkout: "Demo payment accepted. Your order is active.",
  auction: "Auction claimed. Your order is active.",
  sandbox: "Sandbox payment verified. Your order is active.",
  published: "Your service is now published.",
  listing: "Listing availability updated.",
  order: "Order updated.",
  review: "Your review was posted.",
} as const;

function actions(order: Order, actor: Profile) {
  if (order.status === "active") {
    if (actor.id === order.buyer)
      return order.sandbox ? [] : [{ key: "cancel", label: "Cancel order" }];
    if (order.attended < order.sessions)
      return [{ key: "session", label: "Record session" }];
    return [{ key: "deliver", label: "Mark delivered" }];
  }
  if (order.status === "delivered" && actor.id === order.buyer)
    return [{ key: "accept", label: "Accept delivery" }];
  return [];
}

export default async function Workspace({
  searchParams,
}: {
  searchParams: Promise<{ returnTo?: string; error?: string; notice?: string }>;
}) {
  const { returnTo, error, notice } = await searchParams;
  const actor = await persona();
  const account = await accountId();
  const payments = account ? marketplace().pendingPayments(account) : [];
  const orders = actor ? marketplace().orders(actor.id) : [];
  const bids = actor ? marketplace().auctionBids(actor.id) : [];
  const reviewed = actor
    ? marketplace().reviewedOrders(actor.id)
    : new Map<string, string | null>();
  const listings = actor ? marketplace().sellerListings(actor.id) : [];
  const message = Object.entries(messages).find(([key]) => key === notice)?.[1];
  return (
    <div className="frame interior workspace">
      <p className="eyebrow">{account ? "Your account" : "Local demo"}</p>
      <div className="section-head workspace-head">
        <div>
          <h1>{actor ? actor.name + "’s workspace" : "Demo workspace"}</h1>
          <p className="lead">
            {actor
              ? "Manage your services and follow orders in one place."
              : "Choose a sample profile to buy, sell or track services."}
          </p>
        </div>
        {!actor && !returnTo && (
          <Link className="button button-outline" href="/workspace/buying">
            Buyer dashboard
          </Link>
        )}
        {actor && (
          <Link className="button button-primary" href="/workspace/new">
            <Plus size={18} /> Publish a service
          </Link>
        )}
      </div>
      {account ? (
        <div className="panel persona-picker">
          <Link href="/account/tokens" className="button button-outline">
            Agent tokens
          </Link>
          <form action={signOutAccount}>
            <button className="button button-outline">Sign out</button>
          </form>
        </div>
      ) : (
        <form className="panel persona-picker" action={choosePersona}>
          <Settings2 size={20} />
          <label htmlFor="persona">Demo profile</label>
          <select id="persona" name="persona" defaultValue={actor?.id ?? "ava"}>
            {demoProfiles.map((profile) => (
              <option value={profile.id} key={profile.id}>
                {profile.name}
              </option>
            ))}
          </select>
          <input type="hidden" name="returnTo" value={returnTo ?? ""} />
          <button type="submit" className="button button-outline">
            {actor || returnTo ? "Switch profile" : "Enter workspace"}{" "}
            <ArrowRight size={16} />
          </button>
          <Link
            className="text-link"
            href={withMarketplaceReturn("/account", returnTo)}
          >
            Sign in
          </Link>
          <Link
            className="text-link"
            href={withMarketplaceReturn("/account?mode=buyer", returnTo)}
          >
            Create buyer account
          </Link>
        </form>
      )}
      {error && (
        <p role="alert" className="alert error">
          {error.slice(0, 280)}
        </p>
      )}
      {message && (
        <p role="status" className="alert success">
          {message}
        </p>
      )}
      {payments.length > 0 && (
        <section className="workspace-section">
          <h2>Sandbox payments</h2>
          <div className="workspace-list mt-3">
            {payments.map((payment) => (
              <div className="panel order-row" key={payment.id}>
                <div>
                  <h3>{payment.title}</h3>
                  <p className="muted">
                    {providerNames[payment.provider]} ·{" "}
                    {payment.state === "review"
                      ? "Review required"
                      : reservationExpired(payment)
                        ? "Expired"
                        : "Awaiting verification"}
                  </p>
                </div>
                <span>{money(payment.total)}</span>
                <Link className="text-link" href={"/payments/" + payment.id}>
                  Open payment
                </Link>
              </div>
            ))}
          </div>
        </section>
      )}
      {actor && (
        <>
          <div className="mb-4 flex flex-wrap gap-2">
            <Link className="button button-outline" href="/workspace/buying">
              Buyer dashboard
            </Link>
            <Link className="button button-primary" href="/workspace/selling">
              Seller dashboard
            </Link>
            <Link className="button button-outline" href="/workspace/profile">
              Edit seller profile
            </Link>
          </div>
          {bids.length > 0 && (
            <section
              className="workspace-section"
              aria-labelledby="bids-heading"
            >
              <div className="section-head">
                <h2 id="bids-heading">Your bids</h2>
              </div>
              <div className="workspace-list">
                {bids.map((bid) => (
                  <article className="panel order-row" key={bid.listing}>
                    <div>
                      <span className="pill">
                        {bid.open
                          ? bid.leading
                            ? "Highest bid"
                            : "Outbid"
                          : bid.leading
                            ? "You won"
                            : "Auction ended"}
                      </span>
                      <h3>{bid.title}</h3>
                    </div>
                    <strong>{money(bid.ownBid)}</strong>
                    {bid.order ? (
                      <Link
                        className="button button-outline row-actions"
                        href={"#order-" + bid.order}
                      >
                        View order
                      </Link>
                    ) : (
                      <Link
                        className="button button-outline row-actions"
                        href={"/services/" + bid.listing}
                      >
                        View auction
                      </Link>
                    )}
                  </article>
                ))}
              </div>
            </section>
          )}
          <section
            className="workspace-section"
            aria-labelledby="orders-heading"
          >
            <div className="section-head">
              <h2 id="orders-heading">Orders</h2>
              <Link className="text-link" href="/#services">
                Explore services <ArrowRight size={16} />
              </Link>
            </div>
            {orders.length ? (
              <div className="workspace-list">
                {orders.map((order) => (
                  <article
                    className="panel order-row"
                    id={"order-" + order.id}
                    key={order.id}
                  >
                    <div>
                      <div className="row-meta">
                        <span className="pill">{order.status}</span>
                        <span>
                          {actor.id === order.buyer ? "Purchase" : "Sale"}
                        </span>
                      </div>
                      <h3>{order.title}</h3>
                      {order.sessions > 0 && (
                        <p className="muted">
                          {order.attended} of {order.sessions} sessions
                          completed
                        </p>
                      )}
                    </div>
                    <div className="order-total">
                      <strong>{money(order.total)}</strong>
                      {actor.id === order.seller && (
                        <small>
                          {money(order.sellerAmount)} seller share ·{" "}
                          {money(order.fee)} fee
                        </small>
                      )}
                    </div>
                    <div className="row-actions">
                      <Link
                        className="button button-outline"
                        href={"/workspace/orders/" + order.id}
                      >
                        Order details
                      </Link>
                      {actor.id === order.buyer &&
                        order.status === "completed" &&
                        (reviewed.get(order.id) ? (
                          <Link
                            className="button button-outline"
                            href={
                              "/services/" + reviewed.get(order.id) + "#reviews"
                            }
                          >
                            View review
                          </Link>
                        ) : reviewed.has(order.id) ? (
                          <span className="pill">Review posted</span>
                        ) : (
                          <Link
                            className="button button-outline"
                            href={"/workspace/reviews/" + order.id}
                          >
                            Write a review
                          </Link>
                        ))}
                      {actions(order, actor).map((action) => (
                        <form action={changeOrder} key={action.key}>
                          <input type="hidden" name="id" value={order.id} />
                          <input
                            type="hidden"
                            name="action"
                            value={action.key}
                          />
                          <button
                            className="button button-outline"
                            type="submit"
                          >
                            {action.label}
                          </button>
                        </form>
                      ))}
                    </div>
                  </article>
                ))}
              </div>
            ) : (
              <p className="empty">
                Orders will appear here after a demo checkout.
              </p>
            )}
          </section>
          <section
            id="offers"
            className="workspace-section"
            aria-labelledby="listings-heading"
          >
            <div className="section-head">
              <div>
                <h2 id="listings-heading">Your listings</h2>
                <p>
                  {actor.plan} plan ·{" "}
                  {
                    listings.filter(
                      (item) =>
                        item.state === "published" &&
                        (!item.auction || auctionIsOpen(item.auction)),
                    ).length
                  }{" "}
                  of {plans[actor.plan].quota} active
                </p>
              </div>
              <Link className="text-link" href="/plans">
                Compare plans <ArrowRight size={16} />
              </Link>
            </div>
            {listings.length ? (
              <div className="workspace-list">
                {listings.map((item) => (
                  <article className="panel order-row" key={item.id}>
                    <div>
                      <div className="row-meta">
                        <span className="pill">{item.state}</span>
                        <span>
                          {item.auction
                            ? auctionIsOpen(item.auction)
                              ? "Auction open"
                              : "Auction ended"
                            : item.model}
                        </span>
                      </div>
                      <h3>
                        <Link href={"/services/" + item.id}>{item.title}</Link>
                      </h3>
                    </div>
                    <strong>
                      {item.auction && <span className="muted">Minimum </span>}
                      {money(item.price)}
                    </strong>
                    {!item.auction && (
                      <form action={changeListingState} className="row-actions">
                        <input type="hidden" name="id" value={item.id} />
                        <input
                          type="hidden"
                          name="state"
                          value={
                            item.state === "published" ? "paused" : "published"
                          }
                        />
                        <button className="button button-outline" type="submit">
                          {item.state === "published" ? "Pause" : "Reactivate"}
                        </button>
                      </form>
                    )}
                  </article>
                ))}
              </div>
            ) : (
              <p className="empty">You have no listings yet.</p>
            )}
          </section>
        </>
      )}
    </div>
  );
}
