"use client";

import Link from "next/link";
import Image from "next/image";
import {
  ArrowDownRight,
  ArrowRight,
  ArrowUpRight,
  Check,
  ChevronDown,
  Search,
} from "lucide-react";
import { categories, type Category, type Listing } from "../lib/domain";
import {
  catalogCategories,
  catalogUrl,
  type CatalogFilters,
} from "../lib/catalog-filters";
import { categoryArt, ServiceCard } from "./catalog";
import { useCatalog } from "./use-catalog";

function hasFilters(filters: CatalogFilters) {
  return Boolean(filters.q.trim() || filters.category.length || filters.sort);
}

export function Landing({
  initialFilters,
  initialListings,
}: {
  initialFilters: CatalogFilters;
  initialListings: Listing[];
}) {
  const { filters, results, status, update } = useCatalog(
    initialFilters,
    initialListings,
  );
  const { listings } = results;
  const { category, sort } = filters;
  const [firstCategory] = category;
  const q = filters.q.trim();
  const browsing = hasFilters(filters);
  const showingDiscovery = !browsing && !hasFilters(results.filters);
  const defaultFilters: CatalogFilters = { q: "", category: [], sort: "" };
  const resultCount = `${listings.length} ${listings.length === 1 ? "service" : "services"}`;

  function toggle(key: Category): CatalogFilters {
    const selected = new Set(category);
    if (selected.has(key)) selected.delete(key);
    else selected.add(key);
    return {
      ...filters,
      category: catalogCategories.filter((group) => selected.has(group)),
    };
  }
  const auctions = showingDiscovery
    ? listings.filter((listing) => listing.auction)
    : [];
  const featured = hasFilters(results.filters)
    ? listings
    : listings.filter((listing) => listing.featured && !listing.auction);
  const additional = showingDiscovery
    ? listings.filter((listing) => !listing.featured && !listing.auction)
    : [];
  const sellers = showingDiscovery
    ? [
        ...new Map(
          featured.map((listing) => [listing.seller, listing]),
        ).values(),
      ].slice(0, 3)
    : [];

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
            <form
              action="/#services"
              className="landing-search"
              role="search"
              onSubmit={(event) => {
                event.preventDefault();
                update(filters, "jump");
              }}
            >
              <Search size={20} aria-hidden="true" />
              <label htmlFor="search" className="sr-only">
                Search services
              </label>
              <input
                id="search"
                name="q"
                type="search"
                value={filters.q}
                onChange={(event) =>
                  update({ ...filters, q: event.currentTarget.value }, "typing")
                }
                maxLength={120}
                placeholder="Try design system or AI automation"
              />
              {category.map((key) => (
                <input type="hidden" key={key} name="category" value={key} />
              ))}
              {sort && <input type="hidden" name="sort" value={sort} />}
              <button type="submit">
                Search <ArrowRight size={17} aria-hidden="true" />
              </button>
            </form>
            <p className="landing-search-status" role="status">
              {status === "pending"
                ? "Updating results…"
                : status === "error"
                  ? "Couldn’t update results."
                  : browsing
                    ? resultCount
                    : ""}
            </p>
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
          <Link
            className="text-link"
            href={catalogUrl(defaultFilters, "#services")}
            onNavigate={(event) => {
              event.preventDefault();
              update(defaultFilters, "jump");
            }}
          >
            All services <ArrowDownRight size={17} aria-hidden="true" />
          </Link>
        </div>
        <div className="landing-category-grid">
          {catalogCategories.map((key) => (
            <Link
              key={key}
              href={catalogUrl(toggle(key), "#services")}
              className="landing-category"
              data-selected={category.includes(key)}
              aria-description={
                category.includes(key) ? "Selected category" : undefined
              }
              onNavigate={(event) => {
                event.preventDefault();
                update(toggle(key), "jump");
              }}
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
                {categories[key]}
                {category.includes(key) ? (
                  <Check size={15} aria-hidden="true" />
                ) : (
                  <ArrowUpRight size={15} aria-hidden="true" />
                )}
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
                : category.length === 1 && firstCategory
                  ? categories[firstCategory]
                  : browsing
                    ? "All services"
                    : "Featured services"}
            </h2>
            {browsing && (
              <p>
                {status === "ready"
                  ? resultCount
                  : status === "pending"
                    ? "Updating results…"
                    : "Couldn’t update results."}
              </p>
            )}
          </div>
          <div className="catalog-filters">
            <details
              className="catalog-categories"
              onBlur={(event) => {
                if (
                  event.relatedTarget &&
                  !event.currentTarget.contains(event.relatedTarget)
                )
                  event.currentTarget.open = false;
              }}
              onKeyDown={(event) => {
                if (event.key === "Escape" && event.currentTarget.open) {
                  event.currentTarget.open = false;
                  event.currentTarget.querySelector("summary")?.focus();
                }
              }}
            >
              <summary className="button button-outline">
                {category.length
                  ? `Categories (${category.length})`
                  : "Categories"}
                <ChevronDown size={16} aria-hidden="true" />
              </summary>
              <fieldset>
                <legend className="sr-only">Filter by category</legend>
                {catalogCategories.map((key) => (
                  <label key={key}>
                    <input
                      type="checkbox"
                      checked={category.includes(key)}
                      onChange={() => update(toggle(key), "filter")}
                    />
                    {categories[key]}
                  </label>
                ))}
              </fieldset>
            </details>
            <div className="sort">
              <label htmlFor="sort">Sort by</label>
              <select
                id="sort"
                name="sort"
                value={sort}
                onChange={(event) => {
                  const value = event.currentTarget.value;
                  update(
                    {
                      ...filters,
                      sort:
                        value === "recent" || value === "price" ? value : "",
                    },
                    "filter",
                  );
                }}
              >
                <option value="">Featured</option>
                <option value="price">Price: low to high</option>
                <option value="recent">Newest</option>
              </select>
            </div>
            {browsing && (
              <button
                type="button"
                className="text-link"
                onClick={() => update(defaultFilters, "filter")}
              >
                Clear filters
              </button>
            )}
          </div>
        </div>
        {status === "error" && (
          <div className="empty">
            <button
              className="button button-outline"
              type="button"
              onClick={() => update(filters, "refresh")}
            >
              Retry search
            </button>
          </div>
        )}
        {featured.length ? (
          <div className="service-grid" aria-busy={status === "pending"}>
            {featured.map((listing) => (
              <ServiceCard key={listing.id} listing={listing} />
            ))}
          </div>
        ) : (
          status === "ready" && (
            <div className="empty">
              <p>No services match your search.</p>
            </div>
          )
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

      {showingDiscovery && (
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
