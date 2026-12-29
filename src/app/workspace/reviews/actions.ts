"use server";

import { redirect } from "next/navigation";
import { isMarketError } from "../../../lib/domain";
import { marketplace, persona } from "../../../lib/server";

export async function postReview(form: FormData) {
  const actor = await persona();
  if (!actor) redirect("/workspace");
  const order = String(form.get("order") ?? "");
  const buying = form.get("origin") === "buyer";
  if (!/^[a-z0-9-]{1,80}$/.test(order)) redirect("/workspace");
  try {
    marketplace().submitReview(
      actor.id,
      order,
      Number(form.get("rating")),
      String(form.get("description") ?? ""),
    );
  } catch (error) {
    if (!isMarketError(error)) throw error;
    redirect(
      "/workspace/reviews/" +
        order +
        "?error=" +
        encodeURIComponent(error.message) +
        (buying ? "&origin=buyer" : ""),
    );
  }
  redirect(
    buying
      ? "/workspace/buying/reviews?notice=posted"
      : "/workspace?notice=review#order-" + order,
  );
}
