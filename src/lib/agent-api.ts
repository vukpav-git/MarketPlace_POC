import { randomUUID } from "node:crypto";
import { isMarketError, type ListingInput } from "./domain";
import type { Scope } from "./identity";
import { marketplace } from "./server";

export class ApiError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

export function agent(
  request: Request,
  scope: Scope,
  run: (actor: string) => Response | Promise<Response>,
) {
  const reply = async () => {
    try {
      const token = request.headers
        .get("authorization")
        ?.match(/^Bearer ([\w-]{43})$/i)?.[1];
      if (!token) throw new ApiError(401, "An agent bearer token is required.");
      const actor = marketplace().identity.authorizeToken(token, scope);
      if (!actor)
        throw new ApiError(
          403,
          "Token permission unavailable, expired, revoked or rate limited.",
        );
      return await run(actor);
    } catch (error) {
      if (error instanceof ApiError)
        return Response.json(
          { error: error.message },
          { status: error.status },
        );
      if (isMarketError(error))
        return Response.json({ error: error.message }, { status: 409 });
      return Response.json(
        { error: "Unable to process this request." },
        { status: 500 },
      );
    }
  };
  return reply().then((response) => {
    response.headers.set("Cache-Control", "no-store");
    response.headers.set("X-Request-Id", randomUUID());
    return response;
  });
}

export async function listingInput(request: Request): Promise<ListingInput> {
  if (
    !request.headers
      .get("content-type")
      ?.toLowerCase()
      .startsWith("application/json")
  ) {
    throw new ApiError(415, "Send application/json.");
  }
  const reader = request.body?.getReader();
  if (!reader) throw new ApiError(400, "A JSON listing is required.");
  const decoder = new TextDecoder();
  let text = "";
  let bytes = 0;
  for (;;) {
    const chunk = await reader.read();
    if (chunk.done) break;
    bytes += chunk.value.length;
    if (bytes > 8192) {
      await reader.cancel();
      throw new ApiError(413, "Listing body exceeds 8 KiB.");
    }
    text += decoder.decode(chunk.value, { stream: true });
  }
  let body: unknown;
  try {
    body = JSON.parse(text + decoder.decode()) as unknown;
  } catch {
    throw new ApiError(400, "Invalid JSON.");
  }
  if (!body || typeof body !== "object" || Array.isArray(body))
    throw new ApiError(400, "A JSON listing is required.");
  const input = body as Record<string, unknown>;
  if (
    typeof input.title !== "string" ||
    typeof input.description !== "string" ||
    typeof input.category !== "string" ||
    typeof input.model !== "string" ||
    typeof input.price !== "number" ||
    typeof input.days !== "number" ||
    typeof input.capacity !== "number" ||
    typeof input.sessions !== "number"
  ) {
    throw new ApiError(
      400,
      "Listing title, description, category, model, price, days, capacity and sessions are required.",
    );
  }
  return {
    title: input.title,
    description: input.description,
    category: input.category as ListingInput["category"],
    model: input.model as ListingInput["model"],
    price: input.price,
    days: input.days,
    capacity: input.capacity,
    sessions: input.sessions,
    featured: false,
  };
}
