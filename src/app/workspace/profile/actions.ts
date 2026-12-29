"use server";

import { redirect } from "next/navigation";
import { isMarketError } from "../../../lib/domain";
import { marketplace, persona } from "../../../lib/server";

export async function saveSellerProfile(form: FormData) {
  const actor = await persona();
  if (!actor) redirect("/workspace");
  try {
    marketplace().updateSellerProfile(
      actor.id,
      String(form.get("bio") ?? ""),
      String(form.get("skills") ?? ""),
    );
  } catch (error) {
    if (!isMarketError(error)) throw error;
    redirect("/workspace/profile?error=" + encodeURIComponent(error.message));
  }
  redirect("/workspace/profile?saved=1");
}
