"use server";

import { redirect } from "next/navigation";
import { isMarketError, isPlan } from "../../../../lib/domain";
import { marketplace, persona } from "../../../../lib/server";
import { withMarketplaceReturn } from "../../../../lib/service-return";

export async function confirmSellerPlan(form: FormData) {
  const plan = String(form.get("plan") ?? "");
  if (!isPlan(plan)) redirect("/plans");
  const path = "/workspace/selling/plans/" + plan;
  const actor = await persona();
  if (!actor) redirect(withMarketplaceReturn("/workspace", path));
  let id: string;
  try {
    id = marketplace().buySellerPlan(
      actor.id,
      plan,
      String(form.get("key") ?? ""),
    ).id;
  } catch (error) {
    if (!isMarketError(error)) throw error;
    redirect(path + "?error=" + encodeURIComponent(error.message));
  }
  redirect(
    "/workspace/selling/billing?receipt=" +
      encodeURIComponent(id) +
      "#receipt-" +
      id,
  );
}
