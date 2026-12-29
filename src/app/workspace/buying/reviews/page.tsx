import Link from "next/link";
import { marketplace } from "../../../../lib/server";
import { displayDate } from "../../selling/commerce";
import { buyerAt, BuyerFrame, BuyerNotice, buying } from "../buyer";

export const metadata = { title: "My reviews" };
const path = buying + "/reviews";

export default async function BuyerReviews({
  searchParams,
}: {
  searchParams: Promise<{ notice?: string }>;
}) {
  const buyer = await buyerAt(path);
  const { notice } = await searchParams;
  const reviews = marketplace().buyerReviews(buyer.id);
  const average = reviews.length
    ? reviews.reduce((total, review) => total + review.rating, 0) /
      reviews.length
    : null;

  return (
    <BuyerFrame
      title="My reviews"
      path={path}
      subtitle="See the feedback and scores you’ve shared with sellers."
    >
      <BuyerNotice
        message={notice === "posted" ? "Your review was posted." : undefined}
      />
      {average === null ? (
        <p className="empty">
          You can write a review from purchase history after completing an
          order.
        </p>
      ) : (
        <dl className="commerce-stats mb-4">
          <div>
            <dt>Average score given</dt>
            <dd>{average.toFixed(1)} / 5</dd>
          </div>
          <div>
            <dt>Reviews posted</dt>
            <dd>{reviews.length}</dd>
          </div>
        </dl>
      )}
      <div className="workspace-list">
        {reviews.map((review) => (
          <article
            className="panel"
            id={"review-" + review.order}
            key={review.order}
          >
            <div className="flex flex-wrap items-center gap-2">
              <span className="pill">{review.rating} / 5</span>
              <p className="muted">
                {displayDate(Date.parse(review.created))} UTC
              </p>
            </div>
            <h2 className="mt-2 text-lg">{review.title}</h2>
            <p className="mt-2 whitespace-pre-wrap wrap-anywhere">
              {review.description}
            </p>
            <div className="mt-3 flex flex-wrap gap-3">
              <Link
                className="text-link"
                href={"/workspace/orders/" + review.order}
              >
                Order details
              </Link>
              {review.publicListing && (
                <Link
                  className="text-link"
                  href={"/services/" + review.publicListing + "#reviews"}
                >
                  Public service reviews
                </Link>
              )}
            </div>
          </article>
        ))}
      </div>
    </BuyerFrame>
  );
}
