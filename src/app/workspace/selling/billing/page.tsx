import Link from "next/link";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { redirect } from "next/navigation";
import { money, plans } from "../../../../lib/domain";
import { accountId, marketplace, persona } from "../../../../lib/server";
import { displayDate } from "../commerce";
import "../selling.css";

export const metadata = { title: "Plan and billing" };

export default async function Billing({
  searchParams,
}: {
  searchParams: Promise<{ receipt?: string }>;
}) {
  const actor = await persona();
  if (!actor) redirect("/workspace");
  const { receipt } = await searchParams;
  const entries = marketplace().sellerPlanReceipts(actor.id);
  const confirmed = entries.find(
    (entry) => entry.id === receipt && !entry.demo,
  );
  const latest = entries.find((entry) => !entry.demo);
  const currentTerm = latest?.plan === actor.plan ? latest : undefined;
  const registered = Boolean(await accountId());

  return (
    <div className="frame interior commerce">
      <Link
        className="text-link back"
        href={registered ? "/account#selling" : "/workspace/selling"}
      >
        <ArrowLeft size={16} />{" "}
        {registered ? "Back to account" : "Seller dashboard"}
      </Link>
      <h1>Plan &amp; billing</h1>
      {confirmed && (
        <p className="alert success" role="status">
          {confirmed.plan === actor.plan
            ? confirmed.plan + " is active. Your simulated receipt is below."
            : "Your simulated receipt is below."}
        </p>
      )}
      <div className="commerce-hero billing-hero">
        <div>
          <p className="eyebrow">Current plan</p>
          <h2>{actor.plan}</h2>
          <p>
            {plans[actor.plan].quota} active offers and new publications per
            month · {plans[actor.plan].commission}% commission
          </p>
          {currentTerm?.endsAt && (
            <p>Term ends {displayDate(currentTerm.endsAt)} UTC.</p>
          )}
          {!currentTerm && actor.plan !== "Free" && <p>Preset demo plan.</p>}
        </div>
        <Link className="button button-primary" href="/plans">
          Compare plans <ArrowRight size={17} />
        </Link>
      </div>
      <section className="workspace-section">
        <div className="section-head">
          <h2>Plan receipts</h2>
        </div>
        {entries.length ? (
          <div className="workspace-list">
            {entries.map((entry) => (
              <article
                className="panel order-row order-row--summary"
                key={entry.id}
                id={"receipt-" + entry.id}
              >
                <div>
                  <span className="pill">
                    {entry.demo ? "Sample receipt" : "Simulated receipt"}
                  </span>
                  <h3>{entry.plan}</h3>
                  <p className="muted">
                    {displayDate(entry.created)}
                    {entry.endsAt ? " – " + displayDate(entry.endsAt) : ""}
                  </p>
                </div>
                <strong className="row-value">{money(entry.amount)}</strong>
              </article>
            ))}
          </div>
        ) : (
          <p className="empty">Plan receipts appear here after checkout.</p>
        )}
      </section>
    </div>
  );
}
