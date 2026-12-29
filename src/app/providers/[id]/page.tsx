import Link from "next/link";
import Image from "next/image";
import { ArrowLeft, Star } from "lucide-react";
import { notFound } from "next/navigation";
import { marketplace } from "../../../lib/server";
import { categoryArt, ServiceCard } from "../../catalog";
import "../../services/public-detail.css";
import "../seller-profile.css";

const counts = new Intl.NumberFormat("en-US");

export default async function Provider({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const seller = marketplace().sellerPublicProfile(id);
  if (!seller) notFound();
  const specialty = (
    seller.activeOffers.find((offer) => offer.featured) ??
    seller.activeOffers[0]
  )?.category;
  const feedback = marketplace().sellerReviews(id);

  return (
    <div className="frame interior public-detail seller-public">
      <nav className="public-detail-trail" aria-label="Breadcrumb">
        <Link className="text-link" href="/#services">
          <ArrowLeft size={16} aria-hidden="true" /> Back to services
        </Link>
      </nav>
      <header className="seller-public-hero" data-specialty={specialty}>
        {specialty && (
          <div className="seller-storefront-art">
            <Image
              src={categoryArt[specialty]}
              alt=""
              fill
              loading="eager"
              sizes="(max-width: 650px) 92vw, (max-width: 1280px) 70vw, 900px"
            />
          </div>
        )}
        <div className="seller-identity">
          <span className="avatar" aria-hidden="true">
            {seller.initials}
          </span>
          {seller.demo && <span className="pill">Demo seller</span>}
          <h1>{seller.name}</h1>
          {seller.bio && <p>{seller.bio}</p>}
        </div>
        <dl className="seller-public-stats" aria-label="Seller metrics">
          <div>
            <dt>Average rating</dt>
            <dd>
              {seller.ratingAverage === null
                ? "—"
                : `${seller.ratingAverage.toFixed(1)} / 5`}
            </dd>
            <dd className="seller-rating-detail">
              {seller.reviewCount === 0
                ? "No reviews yet"
                : `${counts.format(seller.reviewCount)} ${seller.reviewCount === 1 ? "review" : "reviews"}${seller.demoReviewCount > 0 ? " · includes demo" : ""}`}
            </dd>
          </div>
          <div>
            <dt>Jobs sold</dt>
            <dd>{counts.format(seller.jobsSold)}</dd>
          </div>
          <div>
            <dt>Active offers</dt>
            <dd>{counts.format(seller.activeOffers.length)}</dd>
          </div>
        </dl>
      </header>

      <nav className="public-detail-sections" aria-label="Storefront sections">
        <a href="#seller-offers">Active offers</a>
        <a href="#seller-skills">Skills</a>
        <a href="#seller-feedback-heading">Buyer feedback</a>
      </nav>
      <div className="seller-public-content">
        <section
          className="panel seller-public-skills"
          aria-labelledby="seller-skills"
        >
          <h2 id="seller-skills">Skills</h2>
          {seller.skills.length ? (
            <ul>
              {seller.skills.map((skill) => (
                <li className="pill" key={skill}>
                  {skill}
                </li>
              ))}
            </ul>
          ) : (
            <p className="muted mt-3">No skills listed yet.</p>
          )}
        </section>

        <section aria-labelledby="seller-offers">
          <div className="section-head">
            <h2 id="seller-offers">Active offers</h2>
          </div>
          {seller.activeOffers.length ? (
            <div className="service-grid">
              {seller.activeOffers.map((item) => (
                <ServiceCard key={item.id} listing={item} linkSeller={false} />
              ))}
            </div>
          ) : (
            <p className="empty">This seller has no active offers.</p>
          )}
        </section>
      </div>
      <section
        className="seller-feedback workspace-section"
        aria-labelledby="seller-feedback-heading"
      >
        <div className="section-head">
          <h2 id="seller-feedback-heading">Buyer feedback</h2>
        </div>
        {feedback.length ? (
          <div className="seller-feedback-grid">
            {feedback.map((review) => (
              <article className="panel seller-feedback-card" key={review.id}>
                <div className="flex items-center gap-2">
                  <Star
                    className="text-amber-500"
                    fill="currentColor"
                    size={16}
                    aria-hidden="true"
                  />
                  <strong>{review.rating} out of 5</strong>
                  {review.demo && <span className="pill">Demo review</span>}
                </div>
                <blockquote>{review.description}</blockquote>
                <p className="muted">{review.author}</p>
              </article>
            ))}
          </div>
        ) : (
          <p className="empty">No buyer feedback yet.</p>
        )}
      </section>
    </div>
  );
}
