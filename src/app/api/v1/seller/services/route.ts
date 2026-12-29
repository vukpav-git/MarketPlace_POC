import { agent, ApiError, listingInput } from "../../../../../lib/agent-api";
import { marketplace } from "../../../../../lib/server";

export function GET(request: Request) {
  return agent(request, "services:read", (actor) =>
    Response.json({ services: marketplace().sellerListings(actor) }),
  );
}
export function POST(request: Request) {
  return agent(request, "services:create", async (actor) => {
    const key = request.headers.get("idempotency-key");
    if (!key || !/^[\w.-]{1,100}$/.test(key))
      throw new ApiError(400, "Send a valid Idempotency-Key.");
    const input = await listingInput(request);
    const id = marketplace().createDraft(actor, input, key);
    return Response.json(
      { service: marketplace().listing(id) },
      { status: 201 },
    );
  });
}
