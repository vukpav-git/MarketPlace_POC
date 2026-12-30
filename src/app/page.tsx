import { catalogParams, readCatalogFilters } from "../lib/catalog-filters";
import { marketplace } from "../lib/server";
import { Landing } from "./landing";
import "./landing.css";

export const dynamic = "force-dynamic";

export default async function Home({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const filters = readCatalogFilters(await searchParams);
  return (
    <Landing
      key={catalogParams(filters).toString()}
      initialFilters={filters}
      initialListings={marketplace().catalog(filters)}
    />
  );
}
