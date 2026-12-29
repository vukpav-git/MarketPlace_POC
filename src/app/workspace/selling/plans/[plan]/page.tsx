import { randomUUID } from "node:crypto";
import Link from "next/link";
import { ArrowLeft, ShieldCheck } from "lucide-react";
import { notFound, redirect } from "next/navigation";
import { isPlan, money, plans } from "../../../../../lib/domain";
import { persona } from "../../../../../lib/server";
import { withMarketplaceReturn } from "../../../../../lib/service-return";
import { confirmSellerPlan } from "../actions";
import { SubmitButton } from "../../../../submit-button";
import "../../selling.css";

export const metadata = { title: "Confirm seller plan" };

export default async function PlanCheckout({
  params,
  searchParams,
}: {
  params: Promise<{ plan: string }>;
  searchParams: Promise<{ error?: string }>;
}) {
  const { plan } = await params;
  if (!isPlan(plan)) notFound();
  const actor = await persona();
  if (!actor)
    redirect(
      withMarketplaceReturn("/workspace", "/workspace/selling/plans/" + plan),
    );
  const { error } = await searchParams;
  const details = plans[plan];
  const total = money(details.monthly * 100);

  return (
    <div className="frame interior commerce commerce-narrow">
      <Link className="text-link back" href="/plans">
        <ArrowLeft size={16} /> Compare plans
      </Link>
      <h1>Confirm {plan} plan</h1>
      <p className="lead">Plan for {actor.name}</p>
      <section className="panel commerce-checkout">
        <div className="section-head">
          <h2>{plan}</h2>
          <strong className="booking-price">{total}</strong>
        </div>
        <dl className="commerce-facts">
          <div>
            <dt>Billing term</dt>
            <dd>{details.monthly ? "30 days" : "Free tier"}</dd>
          </div>
          <div>
            <dt>Publication allowance</dt>
            <dd>{details.quota} per month</dd>
          </div>
          <div>
            <dt>Active offers</dt>
            <dd>{details.quota}</dd>
          </div>
          <div>
            <dt>Commission on new orders</dt>
            <dd>{details.commission}%</dd>
          </div>
        </dl>
        <p className="muted mt-4">
          Plan changes take effect immediately. A paid term starts at the full
          listed price and expires to Free. Existing orders and published
          auctions keep their agreed terms.
        </p>
        {error && (
          <p role="alert" className="alert error">
            {error.slice(0, 280)}
          </p>
        )}
        {actor.plan === plan ? (
          <p className="muted mt-4">This plan is already active.</p>
        ) : (
          <form className="mt-4" action={confirmSellerPlan}>
            <input type="hidden" name="plan" value={plan} />
            <input type="hidden" name="key" value={randomUUID()} />
            <SubmitButton
              className="button button-primary"
              pendingLabel="Confirming plan…"
            >
              {details.monthly
                ? `Pay ${total} in simulation`
                : "Confirm Free plan"}
            </SubmitButton>
          </form>
        )}
        <p className="payment-note">
          <ShieldCheck size={17} /> Local simulated checkout
        </p>
      </section>
    </div>
  );
}
