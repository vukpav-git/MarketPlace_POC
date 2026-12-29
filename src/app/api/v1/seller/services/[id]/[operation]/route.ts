import { agent, ApiError } from "../../../../../../../lib/agent-api";
import { marketplace } from "../../../../../../../lib/server";

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string; operation: string }> },
) {
  const { id, operation } = await params;
  if (
    operation !== "publish" &&
    operation !== "pause" &&
    operation !== "archive"
  ) {
    return Response.json(
      { error: "Unknown listing operation." },
      { status: 404 },
    );
  }
  return agent(request, `services:${operation}`, (actor) => {
    const db = marketplace();
    if (db.listing(id)?.seller !== actor)
      throw new ApiError(404, "Listing unavailable.");
    if (operation === "archive") db.archiveListing(actor, id);
    else
      db.setListingState(
        actor,
        id,
        operation === "publish" ? "published" : "paused",
      );
    return Response.json({ service: db.listing(id) });
  });
}
