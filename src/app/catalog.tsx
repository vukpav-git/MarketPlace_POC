import Image from "next/image";
import Link from "next/link";
import {
  ArrowUpRight,
  AudioLines,
  Braces,
  Clock3,
  GraduationCap,
  Megaphone,
  Palette,
  Sparkles,
} from "lucide-react";
import {
  auctionIsOpen,
  categories,
  money,
  type Category,
  type Listing,
} from "../lib/domain";
import { ServiceRating } from "./reviews";

export const categoryIcons = {
  development: Braces,
  design: Palette,
  ai: Sparkles,
  video: AudioLines,
  marketing: Megaphone,
  learning: GraduationCap,
};

const artworks: Record<string, string> = {
  "design-system": "/images/design.webp",
  workflow: "/images/automation.webp",
  "product-site": "/images/development.webp",
};

export function ServiceArt({ listing }: { listing: Listing }) {
  const image = artworks[listing.id];
  const Icon = categoryIcons[listing.category];
  return (
    <div className={`service-art tone-${listing.category}`}>
      {image ? (
        <Image
          src={image}
          alt=""
          fill
          sizes="(max-width: 560px) 92vw, (max-width: 880px) 45vw, 380px"
        />
      ) : (
        <Icon className="art-icon" size={68} strokeWidth={1.25} />
      )}
    </div>
  );
}

export function ServiceCard({ listing }: { listing: Listing }) {
  const auction = listing.auction;
  const open = auction && auctionIsOpen(auction);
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
        <p className="seller-line">
          <span className={`avatar tone-${listing.category}`}>
            {listing.initials}
          </span>
          {listing.name}
        </p>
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
