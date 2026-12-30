import { CreditCard } from "lucide-react";
import { testCards } from "../../../../lib/domain";
import { marketplace } from "../../../../lib/server";
import { buyerAt, BuyerFrame, BuyerNotice, buying } from "../buyer";
import { changePaymentMethod } from "./actions";
import { SubmitButton } from "../../../submit-button";

export const metadata = { title: "Payment methods" };
const path = buying + "/payments";
const messages = new Map([
  ["save", "Test card saved."],
  ["default", "Default payment method updated."],
  ["remove", "Test card removed."],
]);

export default async function PaymentMethods({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; notice?: string }>;
}) {
  const buyer = await buyerAt(path);
  const { error, notice } = await searchParams;
  const methods = marketplace().paymentMethods(buyer.id);
  const cards = Object.entries(testCards).filter(
    ([kind]) => !methods.some((method) => method.kind === kind),
  );

  return (
    <BuyerFrame
      title="Payment methods"
      path={path}
      subtitle="Save test cards to use at simulated checkout."
    >
      <BuyerNotice
        error={error}
        message={notice ? messages.get(notice) : undefined}
      />
      {methods.length === 0 && (
        <p className="empty">No saved payment methods.</p>
      )}
      <div className="workspace-list payment-methods-list">
        {methods.map((method) => {
          const { brand, last4 } = testCards[method.kind];
          return (
            <article
              className="panel order-row order-row--tools"
              key={method.id}
            >
              <div>
                <h2 className="flex items-center gap-2 text-lg">
                  <CreditCard
                    size={22}
                    className="shrink-0"
                    aria-hidden="true"
                  />{" "}
                  {brand} ending in {last4}
                </h2>
                {method.isDefault && <span className="pill mt-1">Default</span>}
              </div>
              <form action={changePaymentMethod} className="row-actions">
                <input type="hidden" name="id" value={method.id} />
                {!method.isDefault && (
                  <SubmitButton
                    className="button button-outline"
                    name="action"
                    value="default"
                  >
                    Set as default
                  </SubmitButton>
                )}
                <SubmitButton
                  className="button button-outline"
                  name="action"
                  value="remove"
                  aria-label={"Remove " + brand + " ending in " + last4}
                >
                  Remove
                </SubmitButton>
              </form>
            </article>
          );
        })}
      </div>
      {cards.length > 0 && (
        <form className="panel listing-form mt-4" action={changePaymentMethod}>
          <input type="hidden" name="action" value="save" />
          <label className="form-wide">
            Test card
            <select
              className="w-full min-w-0"
              name="kind"
              required
              defaultValue=""
            >
              <option value="" disabled>
                Choose a test card
              </option>
              {cards.map(([kind, { brand, last4 }]) => (
                <option key={kind} value={kind}>
                  {brand} ending in {last4}
                </option>
              ))}
            </select>
          </label>
          <div className="form-wide">
            <SubmitButton className="button button-primary">
              Save test card
            </SubmitButton>
          </div>
        </form>
      )}
    </BuyerFrame>
  );
}
