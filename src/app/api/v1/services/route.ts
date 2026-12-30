import { marketplace } from "../../../../lib/server";
import { catalogCategories } from "../../../../lib/catalog-filters";

export function GET(request: Request) {
  const query = new URL(request.url).searchParams;
  const listings = marketplace().catalog({
    q: query.get("q") ?? "",
    category: [...new Set(query.getAll("category").filter(Boolean))].slice(
      0,
      catalogCategories.length,
    ),
    sort: query.get("sort") ?? "",
  });
  return Response.json(
    { services: listings },
    { headers: { "Cache-Control": "no-store" } },
  );
}
