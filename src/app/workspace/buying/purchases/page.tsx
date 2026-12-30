import Link from "next/link";
import { isOrderStatus, money } from "../../../../lib/domain";
import { marketplace } from "../../../../lib/server";
import { providerNames, reservationExpired } from "../../../../lib/sandbox";
import { changeOrder } from "../../../actions";
import { SubmitButton } from "../../../submit-button";
import { displayDate } from "../../selling/commerce";
import { buyerAt, BuyerFrame, BuyerNotice, buying } from "../buyer";

export const metadata = { title: "Purchase history" };
const path = buying + "/purchases";
const filters = [
  ["", "All purchases"],
  ["active", "Active"],
  ["delivered", "Delivered"],
  ["completed", "Completed"],
  ["cancelled", "Cancelled"],
] as const;

export default async function Purchases({
  searchParams,
}: {
  searchParams: Promise<{ status?: string; error?: string; notice?: string }>;
}) {
  const buyer = await buyerAt(path);
  const { status, error, notice } = await searchParams;
  const filter = status && isOrderStatus(status) ? status : undefined;
  const db = marketplace();
  const orders = db.purchaseHistory(buyer.id, filter);
  const reviewed = db.reviewedOrders(buyer.id);
  const pending = filter ? [] : db.pendingPayments(buyer.id);

  return (
    <BuyerFrame
      title="Purchase history"
      path={path}
      subtitle="Find receipts, check delivery and review completed purchases."
    >
      <BuyerNotice
        error={error}
        message={notice === "updated" ? "Purchase updated." : undefined}
      />
      <nav className="commerce-filters" aria-label="Purchase status">
        {filters.map(([value, label]) => (
          <Link
            className="button button-outline"
            key={value}
            href={value ? path + "?status=" + value : path}
            aria-current={(filter ?? "") === value ? "page" : undefined}
          >
            {label}
          </Link>
        ))}
      </nav>
      {pending.length > 0 && (
        <section className="mb-5">
          <h2>Sandbox payments</h2>
          <div className="workspace-list mt-3">
            {pending.map((payment) => (
              <article className="panel order-row" key={payment.id}>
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
                <strong className="row-value">{money(payment.total)}</strong>
                <Link
                  className="button button-outline row-actions"
                  href={"/payments/" + payment.id}
                >
                  Open payment
                </Link>
              </article>
            ))}
          </div>
        </section>
      )}
      {orders.length === 0 && (
        <p className="empty">
          {filter
            ? "No purchases match this status."
            : "Your orders will appear here after checkout."}
        </p>
      )}
      <div className="workspace-list order-list">
        {orders.map((order) => {
          const action =
            order.status === "delivered"
              ? "accept"
              : order.status === "active" && !order.sandbox
                ? "cancel"
                : undefined;
          return (
            <article className="panel order-row" key={order.id}>
              <div>
                <span className="pill capitalize" data-status={order.status}>
                  {order.status}
                </span>
                <h2 className="text-lg">{order.title}</h2>
                <p className="muted">
                  {order.sellerName}
                  {order.placedAt === null
                    ? ""
                    : " · " + displayDate(order.placedAt) + " UTC"}
                </p>
                {order.sessions > 0 && (
                  <p className="muted">
                    {order.attended} of {order.sessions} sessions completed
                  </p>
                )}
              </div>
              <strong className="row-value">{money(order.total)}</strong>
              <div className="row-actions">
                <Link
                  className="button button-outline"
                  href={"/workspace/orders/" + order.id}
                >
                  Order details
                </Link>
                {order.status === "completed" &&
                  (reviewed.has(order.id) ? (
                    <Link
                      className="button button-outline"
                      href={buying + "/reviews#review-" + order.id}
                    >
                      View my review
                    </Link>
                  ) : (
                    <Link
                      className="button button-outline"
                      href={"/workspace/reviews/" + order.id + "?origin=buyer"}
                    >
                      Write a review
                    </Link>
                  ))}
                {action && (
                  <form action={changeOrder}>
                    <input type="hidden" name="id" value={order.id} />
                    <input type="hidden" name="action" value={action} />
                    <input type="hidden" name="origin" value="buyer" />
                    <SubmitButton
                      className="button button-outline"
                      pendingLabel="Updating order…"
                    >
                      {action === "accept" ? "Accept delivery" : "Cancel order"}
                    </SubmitButton>
                  </form>
                )}
              </div>
            </article>
          );
        })}
      </div>
    </BuyerFrame>
  );
}
