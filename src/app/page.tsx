import Link from "next/link";
import Image from "next/image";
import { ArrowDownRight, ArrowRight, ArrowUpRight, Search } from "lucide-react";
import { categories, type Category } from "../lib/domain";
import { marketplace } from "../lib/server";
import { categoryArt, categoryLink, ServiceCard } from "./catalog";
import "./landing.css";

export const dynamic = "force-dynamic";
const groups = Object.entries(categories) as [Category, string][];

type Params = {
  q?: string | string[];
  category?: string | string[];
  sort?: string | string[];
};

export default async function Home({
  searchParams,
}: {
  searchParams: Promise<Params>;
}) {
  const query = await searchParams;
  const q = typeof query.q === "string" ? query.q.slice(0, 120) : "";
  const sort = typeof query.sort === "string" ? query.sort : "";
  const category = groups.find(([key]) => key === query.category)?.[0];
  const listings = marketplace().catalog({ q, category, sort });
  const browsing = Boolean(q || category || sort);
  const auctions = browsing
    ? []
    : listings.filter((listing) => listing.auction);
  const featured = browsing
    ? listings
    : listings.filter((listing) => listing.featured && !listing.auction);
  const additional = browsing
    ? []
    : listings.filter((listing) => !listing.featured && !listing.auction);
  const sellers = browsing
    ? []
    : [
        ...new Map(
          featured.map((listing) => [listing.seller, listing]),
        ).values(),
      ].slice(0, 3);

  return (
    <div className="landing">
      <section className="frame landing-hero" aria-labelledby="hero-title">
        <div className="landing-hero-inner">
          <div className="landing-hero-copy">
            <h1 id="hero-title">
              Make good <em>work happen.</em>
            </h1>
            <p>
              Find independent specialists for your next project, from design
              and development to AI and beyond.
            </p>
            <form action="/#services" className="landing-search">
              <Search size={20} aria-hidden="true" />
              <label htmlFor="search" className="sr-only">
                Search services
              </label>
              <input
                id="search"
                name="q"
                defaultValue={q}
                maxLength={120}
                placeholder="Try design system or AI automation"
              />
              <button type="submit">
                Search <ArrowRight size={17} aria-hidden="true" />
              </button>
            </form>
          </div>
          <div className="landing-hero-media">
            <Image
              src="/images/landing/studio-hero.webp"
              alt=""
              fill
              sizes="(max-width: 760px) 1px, (max-width: 1300px) 50vw, 650px"
              fetchPriority="high"
              data-testid="landing-hero-art"
            />
          </div>
        </div>
      </section>

      <section
        className="frame landing-categories"
        aria-labelledby="categories-heading"
      >
        <div className="section-head">
          <h2 id="categories-heading">Browse by category</h2>
          <Link className="text-link" href={categoryLink()}>
            All services <ArrowDownRight size={17} aria-hidden="true" />
          </Link>
        </div>
        <div className="landing-category-grid">
          {groups.map(([key, label]) => (
            <Link
              key={key}
              href={categoryLink(key, undefined, sort)}
              className="landing-category"
              aria-current={category === key ? "true" : undefined}
            >
              <div className="landing-category-photo">
                <Image
                  src={categoryArt[key]}
                  alt=""
                  fill
                  sizes="(max-width: 800px) 32px, (max-width: 1350px) 4vw, 54px"
                />
              </div>
              <span className="landing-category-label">
                {label}
                <ArrowUpRight size={15} aria-hidden="true" />
              </span>
            </Link>
          ))}
        </div>
      </section>

      <section
        className="frame landing-catalog landing-section"
        id="services"
        aria-labelledby="services-heading"
      >
        <div className="section-head browse-head">
          <div>
            <h2 id="services-heading">
              {q
                ? `Results for “${q}”`
                : category
                  ? categories[category]
                  : sort
                    ? "All services"
                    : "Featured services"}
            </h2>
            {browsing && (
              <p>
                {listings.length}{" "}
                {listings.length === 1 ? "service" : "services"}
              </p>
            )}
          </div>
          <form className="sort" action="/#services">
            {q && <input type="hidden" name="q" value={q} />}
            {category && (
              <input type="hidden" name="category" value={category} />
            )}
            <label htmlFor="sort">Sort by</label>
            <select id="sort" name="sort" defaultValue={sort}>
              <option value="">Featured</option>
              <option value="price">Price: low to high</option>
              <option value="recent">Newest</option>
            </select>
            <button className="button button-outline" type="submit">
              Apply
            </button>
          </form>
        </div>
        {listings.length ? (
          <div className="service-grid">
            {featured.map((listing) => (
              <ServiceCard key={listing.id} listing={listing} />
            ))}
          </div>
        ) : (
          <div className="empty">
            <p>No services match your search.</p>
            <Link className="text-link" href={categoryLink()}>
              Clear filters <ArrowRight size={16} aria-hidden="true" />
            </Link>
          </div>
        )}
      </section>

      {sellers.length > 0 && (
        <section
          className="frame landing-section"
          aria-labelledby="sellers-heading"
        >
          <div className="section-head">
            <div>
              <h2 id="sellers-heading">Meet the sellers</h2>
              <p>
                Explore their specialties, buyer feedback and active offers.
              </p>
            </div>
          </div>
          <div className="landing-provider-grid">
            {sellers.map((seller) => (
              <Link
                key={seller.seller}
                className={`landing-provider tone-${seller.category}`}
                href={"/providers/" + seller.seller}
              >
                <div className="landing-provider-art">
                  <Image
                    src={categoryArt[seller.category]}
                    alt=""
                    fill
                    sizes="(max-width: 540px) 94vw, 32vw"
                  />
                </div>
                <div className="landing-provider-copy">
                  <div>
                    <h3>{seller.name}</h3>
                    <p>{categories[seller.category]}</p>
                  </div>
                  <ArrowUpRight size={20} aria-hidden="true" />
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      {auctions.length > 0 && (
        <section
          className="frame landing-auctions landing-catalog"
          aria-labelledby="auctions-heading"
        >
          <div className="landing-auctions-intro">
            <h2 id="auctions-heading">Bid on a service</h2>
            <p>
              Explore seven-day auctions, see the highest bid, and place your
              own while bidding is open.
            </p>
          </div>
          <div className="service-grid">
            {auctions.map((listing) => (
              <ServiceCard key={listing.id} listing={listing} />
            ))}
          </div>
        </section>
      )}

      {additional.length > 0 && (
        <section
          className="frame landing-section landing-catalog"
          aria-labelledby="more-heading"
        >
          <div className="section-head">
            <h2 id="more-heading">More to explore</h2>
          </div>
          <div className="service-grid">
            {additional.map((listing) => (
              <ServiceCard key={listing.id} listing={listing} />
            ))}
          </div>
        </section>
      )}

      {!browsing && (
        <section
          className="frame landing-seller landing-section"
          aria-labelledby="seller-heading"
        >
          <div className="landing-seller-panel">
            <div className="landing-seller-media">
              <Image
                src="/images/landing/seller-studio.webp"
                alt=""
                fill
                sizes="(max-width: 760px) 94vw, 52vw"
              />
            </div>
            <div className="landing-seller-copy">
              <h2 id="seller-heading">Sell on Relay.</h2>
              <p>
                Set your terms, publish your service, and give clients a place
                to find your work.
              </p>
              <Link className="button" href="/workspace/new">
                Publish a service <ArrowUpRight size={17} aria-hidden="true" />
              </Link>
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
