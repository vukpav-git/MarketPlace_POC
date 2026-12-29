import { marketplace } from "../../../../lib/server";

export function GET(request: Request) {
  const query = new URL(request.url).searchParams;
  const listings = marketplace().catalog({
    q: query.get("q") ?? "",
    category: query.get("category") ?? "",
    sort: query.get("sort") ?? "",
  });
  return Response.json(
    { services: listings },
    { headers: { "Cache-Control": "no-store" } },
  );
}
