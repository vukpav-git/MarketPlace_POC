import Link from "next/link";
import { ArrowRight, Check } from "lucide-react";
import { plans } from "../../lib/domain";
import { persona } from "../../lib/server";

export const metadata = { title: "Seller plans" };

export default async function Plans() {
  const actor = await persona();
  return (
    <div className="frame interior plans-page">
      <p className="eyebrow">Selling on Relay</p>
      <h1>Seller plans</h1>
      <p className="lead">
        Compare publication limits and commission rates. Choose a plan for a
        30-day simulated term.
      </p>
      <div className="plan-grid">
        {Object.entries(plans).map(([name, plan]) => (
          <article
            className={`panel plan ${name === "Gold" ? "plan-highlight" : ""}`}
            key={name}
          >
            <h2>{name}</h2>
            <p className="booking-price">
              ${plan.monthly}
              <span>{plan.monthly ? " / 30 days" : " / ongoing"}</span>
            </p>
            <ul className="fact-list">
              <li>
                <Check size={17} /> {plan.quota} new{" "}
                {plan.quota === 1 ? "listing" : "listings"} per month
              </li>
              <li>
                <Check size={17} /> {plan.quota} active{" "}
                {plan.quota === 1 ? "listing" : "listings"}
              </li>
              <li>
                <Check size={17} /> {plan.commission}% platform commission
              </li>
              <li>
                <Check size={17} /> {100 - plan.commission}% seller share
              </li>
            </ul>
            {actor?.plan === name ? (
              <p className="muted font-bold">Current plan</p>
            ) : (
              <Link
                className="button button-primary w-full"
                href={"/workspace/selling/plans/" + name}
              >
                Choose {name} <ArrowRight size={16} aria-hidden="true" />
              </Link>
            )}
          </article>
        ))}
      </div>
      <Link
        href={actor ? "/workspace/selling/billing" : "/workspace"}
        className="button button-outline"
      >
        {actor ? "Plan & billing" : "Open demo workspace"}{" "}
        <ArrowRight size={17} />
      </Link>
    </div>
  );
}
