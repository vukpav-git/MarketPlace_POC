import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { redirect } from "next/navigation";
import { isOrderStatus } from "../../../../lib/domain";
import { accountId, marketplace, persona } from "../../../../lib/server";
import { SaleRows } from "../commerce";
import "../selling.css";

const filters = [
  ["", "All sales"],
  ["active", "Active"],
  ["delivered", "Delivered"],
  ["completed", "Completed"],
  ["cancelled", "Cancelled"],
] as const;

export const metadata = { title: "Selling history" };

export default async function Sales({
  searchParams,
}: {
  searchParams: Promise<{ status?: string }>;
}) {
  const actor = await persona();
  if (!actor) redirect("/workspace");
  const { status: selected = "" } = await searchParams;
  const status = isOrderStatus(selected) ? selected : undefined;
  const orders = marketplace().salesHistory(actor.id, status);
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
      <h1>Selling history</h1>
      <p className="lead">
        Browse your sales and open any order for its recorded payment and
        fulfillment details.
      </p>
      <nav className="commerce-filters" aria-label="Sales status">
        {filters.map(([key, label]) => (
          <Link
            key={label}
            className="button button-outline"
            href={key ? "?status=" + key : "/workspace/selling/sales"}
            aria-current={key === (status ?? "") ? "page" : undefined}
          >
            {label}
          </Link>
        ))}
      </nav>
      <SaleRows orders={orders} />
    </div>
  );
}
