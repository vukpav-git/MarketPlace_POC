import Link from "next/link";
import { ArrowRight, Check, CircleCheck, Layers3 } from "lucide-react";
import { money, plans } from "../../lib/domain";
import { persona } from "../../lib/server";
import "./plans.css";

export const metadata = { title: "Seller plans" };

export default async function Plans() {
  const actor = await persona();
  const lowestCommission = Math.min(
    ...Object.values(plans).map(({ commission }) => commission),
  );
  return (
    <div className="frame interior plans-page">
      <header className="plans-heading">
        <div>
          <p className="eyebrow">Selling on Relay</p>
          <h1>Seller plans</h1>
          <p className="lead">
            Compare listing limits and see how much you keep from each sale.
            Paid plans run for 30 days in simulation.
          </p>
        </div>
        <Link
          href={actor ? "/workspace/selling/billing" : "/workspace"}
          className="button button-outline"
        >
          {actor ? "Plan & billing" : "Open demo workspace"}{" "}
          <ArrowRight size={17} aria-hidden="true" />
        </Link>
      </header>
      <div className="plan-grid">
        {Object.entries(plans).map(([name, plan]) => {
          const current = actor?.plan === name;
          const share = 100 - plan.commission;
          const bestRate = plan.commission === lowestCommission;
          const listing = plan.quota === 1 ? "listing" : "listings";
          return (
            <article
              className="panel plan-comparison-card"
              data-current={current || undefined}
              key={name}
            >
              <div className="plan-card-heading">
                <h2>{name}</h2>
                {bestRate && (
                  <span className="pill plan-rate">Lowest commission</span>
                )}
              </div>
              <p className="plan-price">
                <strong>{money(plan.monthly * 100)}</strong>
                <span>{plan.monthly ? "for 30 days" : "ongoing"}</span>
              </p>
              <ul className="plan-features">
                <li>
                  <Check size={16} aria-hidden="true" />
                  <span>
                    {plan.quota} new {listing} per month
                  </span>
                </li>
                <li>
                  <Check size={16} aria-hidden="true" />
                  <span>
                    {plan.quota} active {listing}
                  </span>
                </li>
                <li>
                  <Check size={16} aria-hidden="true" />
                  <span>{plan.commission}% platform commission</span>
                </li>
              </ul>
              <div className="plan-share">
                <div>
                  <span>Seller share</span>
                  <strong>{share}%</strong>
                </div>
                <meter
                  min={0}
                  max={100}
                  value={share}
                  aria-label="Seller share"
                />
              </div>
              {current ? (
                <p className="plan-current">
                  <CircleCheck size={17} aria-hidden="true" /> Current plan
                </p>
              ) : (
                <Link
                  className={
                    "button w-full " +
                    (bestRate ? "button-primary" : "button-outline")
                  }
                  href={"/workspace/selling/plans/" + name}
                >
                  Choose {name} <ArrowRight size={16} aria-hidden="true" />
                </Link>
              )}
            </article>
          );
        })}
      </div>
      <p className="plans-note">
        <Layers3 size={18} aria-hidden="true" />
        Paid plans return to Free when the term ends. Existing orders and
        published auctions keep their agreed terms.
      </p>
    </div>
  );
}
