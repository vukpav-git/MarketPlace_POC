import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { accountId, marketplace } from "../../../lib/server";
import { money } from "../../../lib/domain";
import { providerNames, reservationExpired } from "../../../lib/sandbox";
import { confirmSandboxPayment } from "../actions";
import { SubmitButton } from "../../submit-button";

export default async function PaymentStatus({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ checked?: string; error?: string }>;
}) {
  const { id } = await params;
  const { checked, error } = await searchParams;
  const account = await accountId();
  if (!account) redirect("/account");
  const payment = marketplace().payment(id);
  if (payment?.buyer !== account) notFound();
  const expired = reservationExpired(payment);
  return (
    <div className="frame interior editor">
      <p className="eyebrow">{providerNames[payment.provider]}</p>
      <h1>Sandbox checkout</h1>
      <p className="lead">
        {payment.title} · {money(payment.total)} USD
      </p>
      <div className="panel">
        {payment.state === "paid" ? (
          <p role="status">Payment verified. Your order is active.</p>
        ) : payment.state === "review" ? (
          <p role="status">
            The provider confirmed payment after the reservation expired. The
            sandbox payment requires manual review.
          </p>
        ) : (
          <>
            <p role="status">
              {expired
                ? "The reservation has expired."
                : checked
                  ? "The provider has not completed this sandbox payment."
                  : "Confirm the payment after returning from the provider."}
            </p>
            {error && (
              <p className="alert error" role="alert">
                {error.slice(0, 280)}
              </p>
            )}
            {payment.reference && (
              <form className="mt-3" action={confirmSandboxPayment}>
                <input type="hidden" name="id" value={id} />
                <SubmitButton
                  className="button button-primary"
                  pendingLabel="Checking sandbox payment…"
                >
                  Verify sandbox payment
                </SubmitButton>
              </form>
            )}
            {!expired && payment.url && (
              <a className="text-link mt-3" href={payment.url}>
                Return to sandbox checkout
              </a>
            )}
          </>
        )}
        <p className="mt-3">
          <Link className="text-link" href="/workspace">
            Back to workspace
          </Link>
        </p>
      </div>
    </div>
  );
}
