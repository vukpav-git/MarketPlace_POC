import Link from "next/link";
import { ArrowRight, Check } from "lucide-react";
import { plans } from "../../lib/domain";

export const metadata = { title: "Seller plans" };

export default function Plans() {
  return (
    <div className="frame interior plans-page">
      <p className="eyebrow">Selling on Relay</p>
      <h1>Seller plans</h1>
      <p className="lead">
        Compare monthly publication allowances and commission rates. Plan
        assignments are preset in the local demo.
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
              <span> / month</span>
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
          </article>
        ))}
      </div>
      <Link href="/workspace" className="button button-primary">
        Open demo workspace <ArrowRight size={17} />
      </Link>
    </div>
  );
}
