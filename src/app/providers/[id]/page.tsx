import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { notFound } from "next/navigation";
import { marketplace } from "../../../lib/server";
import { ServiceCard } from "../../catalog";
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

  return (
    <div className="frame interior seller-public">
      <Link className="text-link back" href="/#services">
        <ArrowLeft size={16} /> Back to services
      </Link>
      <header className="seller-public-hero">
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
    </div>
  );
}
