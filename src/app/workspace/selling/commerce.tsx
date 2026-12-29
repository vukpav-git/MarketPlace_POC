import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { money, type OrderDetails } from "../../../lib/domain";

const date = new Intl.DateTimeFormat("en-US", {
  dateStyle: "medium",
  timeZone: "UTC",
});
export const displayDate = (value: number) => date.format(value);

export function SaleRows({ orders }: { orders: OrderDetails[] }) {
  if (!orders.length) return <p className="empty">No sales match this view.</p>;
  return (
    <div className="workspace-list">
      {orders.map((order) => (
        <article className="panel order-row commerce-sale" key={order.id}>
          <div>
            <span className="pill" data-status={order.status}>
              {order.status}
            </span>
            <h3>{order.title}</h3>
            <p className="muted">
              {order.buyerName}
              {order.placedAt === null
                ? ""
                : " · " + displayDate(order.placedAt)}
            </p>
          </div>
          <div className="order-total">
            <strong>{money(order.total)}</strong>
            <small>
              {order.status === "cancelled"
                ? "Cancelled"
                : money(order.sellerAmount) + " seller share"}
            </small>
          </div>
          <Link
            className="button button-outline row-actions"
            href={"/workspace/orders/" + order.id}
          >
            View order <ArrowUpRight size={15} />
          </Link>
        </article>
      ))}
    </div>
  );
}
