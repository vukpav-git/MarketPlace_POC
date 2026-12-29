import { agent, ApiError, listingInput } from "../../../../../../lib/agent-api";
import { marketplace } from "../../../../../../lib/server";

type Context = { params: Promise<{ id: string }> };
export function PATCH(request: Request, { params }: Context) {
  return agent(request, "services:update", async (actor) => {
    const { id } = await params;
    if (marketplace().listing(id)?.seller !== actor)
      throw new ApiError(404, "Listing unavailable.");
    marketplace().editListing(actor, id, await listingInput(request));
    return Response.json({ service: marketplace().listing(id) });
  });
}
