"use server";

import { redirect } from "next/navigation";
import { isMarketError } from "../../../../lib/domain";
import { marketplace } from "../../../../lib/server";
import { buyerAt, buying } from "../buyer";

const path = buying + "/payments";

export async function changePaymentMethod(form: FormData) {
  const buyer = await buyerAt(path);
  const db = marketplace();
  const action = String(form.get("action") ?? "");
  try {
    if (action === "save") {
      db.saveTestCard(buyer.id, String(form.get("kind") ?? ""));
    } else {
      db.updateTestCard(buyer.id, String(form.get("id") ?? ""), action);
    }
  } catch (error) {
    if (!isMarketError(error)) throw error;
    redirect(path + "?error=" + encodeURIComponent(error.message));
  }
  redirect(path + "?notice=" + action);
}
