import Link from "next/link";
import Image from "next/image";
import { ArrowDownRight, ArrowRight, Search } from "lucide-react";
import { categories, type Category } from "../lib/domain";
import { marketplace } from "../lib/server";
import { categoryIcons, categoryLink, ServiceCard } from "./catalog";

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
  const filtered = Boolean(q || category);
  return (
    <>
      <section className="frame hero-wrap" aria-labelledby="hero-title">
        <div className="hero">
          <Image
            className="hero-image"
            src="/images/hero.webp"
            alt=""
            fill
            sizes="(max-width: 1250px) 96vw, 1232px"
            preload
          />
          <div className="hero-shade" />
          <div className="hero-content">
            <p className="hero-tag">
              <span /> Digital services marketplace
            </p>
            <h1 id="hero-title">
              Find your next
              <br />
              <em>expert.</em>
            </h1>
            <p className="hero-description">
              Work with independent specialists in design, development, AI and
              more.
            </p>
            <form action="/#services" className="search">
              <Search size={20} />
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
                Search <ArrowRight size={17} />
              </button>
            </form>
          </div>
        </div>
      </section>
      <section
        className="frame catalog-section"
        aria-labelledby="categories-heading"
      >
        <div className="section-head">
          <h2 id="categories-heading">Browse by category</h2>
          <Link className="text-link" href={categoryLink()}>
            All services <ArrowDownRight size={16} />
          </Link>
        </div>
        <div className="category-grid">
          {groups.map(([key, label]) => {
            const Icon = categoryIcons[key];
            return (
              <Link
                key={key}
                href={categoryLink(key, undefined, sort)}
                className="category-tile"
                aria-current={category === key ? "true" : undefined}
              >
                <span className={`category-icon tone-${key}`}>
                  <Icon size={20} strokeWidth={1.8} />
                </span>
                <span>{label}</span>
              </Link>
            );
          })}
        </div>
      </section>
      <section
        className="frame catalog-section services-section"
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
            <p>
              {filtered || sort
                ? `${listings.length} ${listings.length === 1 ? "service" : "services"}`
                : "Explore sample projects from independent specialists."}
            </p>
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
          <>
            <div className="service-grid">
              {(filtered || sort
                ? listings
                : listings.filter((listing) => listing.featured)
              ).map((listing) => (
                <ServiceCard key={listing.id} listing={listing} />
              ))}
            </div>
            {!filtered && !sort && (
              <>
                <h2 className="more-heading">More to explore</h2>
                <div className="service-grid">
                  {listings
                    .filter((listing) => !listing.featured)
                    .map((listing) => (
                      <ServiceCard key={listing.id} listing={listing} />
                    ))}
                </div>
              </>
            )}
          </>
        ) : (
          <div className="empty">
            <p>No services match your search.</p>
            <Link className="text-link" href={categoryLink()}>
              Clear filters <ArrowRight size={16} />
            </Link>
          </div>
        )}
      </section>
    </>
  );
}
