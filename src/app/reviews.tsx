import { Star } from "lucide-react";
import type { Listing, Review } from "../lib/domain";

export function ServiceRating({ listing }: { listing: Listing }) {
  if (listing.ratingAverage === null) return null;
  return (
    <span className="inline-flex flex-wrap items-center gap-x-1.5 gap-y-0.5">
      <Star
        size={16}
        fill="currentColor"
        className="text-amber-500"
        aria-hidden="true"
      />
      <strong>{listing.ratingAverage.toFixed(1)} / 5</strong>
      <span className="muted">
        ({listing.reviewCount}{" "}
        {listing.reviewCount === 1 ? "review" : "reviews"}
        {listing.demoReviewCount > 0 ? " · includes demo" : ""})
      </span>
    </span>
  );
}

const date = new Intl.DateTimeFormat("en", {
  dateStyle: "medium",
  timeZone: "UTC",
});

export function ServiceReviews({
  listing,
  reviews,
}: {
  listing: Listing;
  reviews: Review[];
}) {
  return (
    <section
      id="reviews"
      className="workspace-section scroll-mt-5"
      aria-labelledby="reviews-heading"
    >
      <div className="section-head flex-wrap">
        <h2 id="reviews-heading">Buyer reviews</h2>
        <ServiceRating listing={listing} />
      </div>
      {reviews.length ? (
        <>
          {listing.reviewCount > reviews.length && (
            <p className="muted mb-3">
              Showing the latest {reviews.length} reviews.
            </p>
          )}
          <ul className="workspace-list">
            {reviews.map((review) => (
              <li key={review.id} className="panel">
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                  <strong className="wrap-anywhere">{review.author}</strong>
                  <span className="pill">{review.rating} out of 5</span>
                  {review.demo && <span className="muted">Demo review</span>}
                  <time className="muted" dateTime={review.created}>
                    {date.format(new Date(review.created))}
                  </time>
                </div>
                <p className="body-copy mt-2 whitespace-pre-wrap wrap-anywhere">
                  {review.description}
                </p>
              </li>
            ))}
          </ul>
        </>
      ) : (
        <p className="empty">No reviews yet.</p>
      )}
    </section>
  );
}
