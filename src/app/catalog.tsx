import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, Clock3 } from "lucide-react";
import {
  auctionIsOpen,
  categories,
  money,
  type Category,
  type Listing,
} from "../lib/domain";
import { ServiceRating } from "./reviews";

export const categoryArt: Record<Category, string> = {
  development: "/images/landing/development.webp",
  design: "/images/landing/design.webp",
  ai: "/images/landing/automation.webp",
  video: "/images/landing/video.webp",
  marketing: "/images/landing/marketing.webp",
  learning: "/images/landing/learning.webp",
};

const artworks: Record<string, string> = {
  "design-system": "/images/design.webp",
  workflow: "/images/automation.webp",
  "product-site": "/images/development.webp",
  gaming: "/images/landing/gameplay-coaching.webp",
  language: "/images/landing/mandarin-lessons.webp",
  illustration: "/images/landing/editorial-illustration.webp",
  "auction-video": "/images/landing/video-planning.webp",
};

export function ServiceArt({
  listing,
  sizes = "(max-width: 540px) 94vw, (max-width: 760px) 46vw, (max-width: 1100px) 42vw, 520px",
}: {
  listing: Listing;
  sizes?: string;
}) {
  const image = artworks[listing.id] ?? categoryArt[listing.category];
  return (
    <div className={`service-art tone-${listing.category}`}>
      <Image src={image} alt="" fill sizes={sizes} />
    </div>
  );
}

export function ServiceCard({
  listing,
  linkSeller = true,
}: {
  listing: Listing;
  linkSeller?: boolean;
}) {
  const auction = listing.auction;
  const open = auction && auctionIsOpen(auction);
  const seller = (
    <>
      <span className={`avatar tone-${listing.category}`} aria-hidden="true">
        {listing.initials}
      </span>
      {listing.name}
    </>
  );
  return (
    <article className="service-card">
      <Link
        className="art-link"
        href={"/services/" + listing.id}
        tabIndex={-1}
        aria-hidden="true"
      >
        <ServiceArt listing={listing} />
      </Link>
      <div className="service-body">
        <div className="card-meta">
          <span className="category-name">{categories[listing.category]}</span>
          <span>
            {auction
              ? open
                ? "Auction open"
                : "Auction ended"
              : listing.model}
          </span>
        </div>
        <h3>
          <Link href={"/services/" + listing.id}>
            {listing.title} <ArrowUpRight size={17} />
          </Link>
        </h3>
        {linkSeller ? (
          <Link
            className="seller-line profile-link self-start"
            href={"/providers/" + listing.seller}
          >
            {seller}
          </Link>
        ) : (
          <p className="seller-line">{seller}</p>
        )}
        {listing.reviewCount > 0 && (
          <div className="mt-2">
            <ServiceRating listing={listing} />
          </div>
        )}
        <div className="card-footer">
          <span>
            <Clock3 size={15} /> {listing.days} days
          </span>
          <span className="text-right">
            {auction && (
              <span className="muted mr-1.5">
                {auction.highestBid === null
                  ? "Minimum"
                  : open
                    ? "Highest bid"
                    : "Winning bid"}
              </span>
            )}
            <span className="price">
              {money(auction?.highestBid ?? listing.price)}
            </span>
          </span>
        </div>
      </div>
    </article>
  );
}

export function categoryLink(category?: Category, q?: string, sort?: string) {
  const query = new URLSearchParams();
  if (category) query.set("category", category);
  if (q) query.set("q", q);
  if (sort) query.set("sort", sort);
  return (query.size ? "/?" + query : "/") + "#services";
}
