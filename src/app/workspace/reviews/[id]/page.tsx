import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { marketplace, persona } from "../../../../lib/server";
import { postReview } from "../actions";
import { SubmitButton } from "../../../submit-button";

export const metadata = { title: "Write a review" };

export default async function ReviewPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ error?: string; origin?: string }>;
}) {
  const { id } = await params;
  const { error, origin } = await searchParams;
  const buying = origin === "buyer";
  const actor = await persona();
  if (!actor) redirect("/workspace");
  const db = marketplace();
  const order = db.reviewableOrder(actor.id, id);
  if (!order) {
    if (db.reviewedOrders(actor.id).has(id))
      redirect(buying ? "/workspace/buying/reviews" : "/workspace#order-" + id);
    notFound();
  }
  return (
    <div className="frame interior editor">
      <Link
        className="text-link back"
        href={buying ? "/workspace/buying/purchases" : "/workspace#order-" + id}
      >
        {buying ? "Back to purchases" : "Back to order"}
      </Link>
      <h1>Write a review</h1>
      <p className="lead">{order.title}</p>
      <form className="panel listing-form" action={postReview}>
        <input type="hidden" name="order" value={id} />
        {buying && <input type="hidden" name="origin" value="buyer" />}
        {error && (
          <p className="alert error form-wide" role="alert">
            {error.slice(0, 280)}
          </p>
        )}
        <label className="form-wide">
          Rating
          <select name="rating" defaultValue="" required>
            <option value="" disabled>
              Choose a rating
            </option>
            {[5, 4, 3, 2, 1].map((rating) => (
              <option key={rating} value={rating}>
                {rating} out of 5
              </option>
            ))}
          </select>
        </label>
        <label className="form-wide">
          Review description
          <textarea name="description" required maxLength={1000} rows={5} />
        </label>
        <p className="muted form-wide">
          Your rating, description and display name will appear on the service
          page.
        </p>
        <div className="form-wide">
          <SubmitButton
            className="button button-primary"
            pendingLabel="Posting review…"
          >
            Post review
          </SubmitButton>
        </div>
      </form>
    </div>
  );
}
