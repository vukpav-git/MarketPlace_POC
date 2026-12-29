"use server";

import { redirect } from "next/navigation";
import { MarketError, type ListingInput } from "../lib/domain";
import { marketplace, persona, savePersona } from "../lib/server";

const field = (form: FormData, key: string) => String(form.get(key) ?? "");
const workspace = "/workspace";

async function mutation(
  path: string,
  done: string,
  change: (actor: string) => void,
) {
  const profile = await persona();
  if (!profile) redirect(workspace);
  try {
    change(profile.id);
  } catch (error) {
    if (!(error instanceof MarketError)) throw error;
    redirect(path + "?error=" + encodeURIComponent(error.message));
  }
  redirect(done);
}

export async function choosePersona(form: FormData) {
  await savePersona(field(form, "persona"));
  const target = field(form, "returnTo");
  redirect(/^\/services\/[a-z0-9-]+$/.test(target) ? target : workspace);
}

export async function publishListing(form: FormData) {
  await mutation("/workspace/new", workspace + "?notice=published", (actor) => {
    const price = field(form, "price").trim();
    if (!/^\d{1,6}(\.\d{1,2})?$/.test(price))
      throw new MarketError("Enter a valid USD price.");
    marketplace().publish(actor, {
      title: field(form, "title"),
      description: field(form, "description"),
      category: field(form, "category") as ListingInput["category"],
      model: field(form, "model") as ListingInput["model"],
      price: Math.round(Number(price) * 100),
      capacity: Number(field(form, "capacity")),
      days: Number(field(form, "days")),
      sessions: Number(field(form, "sessions")),
      featured: false,
    });
  });
}

export async function changeListingState(form: FormData) {
  await mutation(workspace, workspace + "?notice=listing", (actor) => {
    marketplace().setListingState(
      actor,
      field(form, "id"),
      field(form, "state"),
    );
  });
}

export async function buyListing(form: FormData) {
  const id = field(form, "id");
  if (!/^[a-z0-9-]+$/.test(id)) redirect("/");
  const actor = await persona();
  if (!actor) redirect(workspace);
  let order: string;
  try {
    order = marketplace().checkout(actor.id, id, field(form, "key"));
  } catch (error) {
    if (!(error instanceof MarketError)) throw error;
    redirect("/services/" + id + "?error=" + encodeURIComponent(error.message));
  }
  redirect(workspace + "?notice=checkout#order-" + order);
}

export async function changeOrder(form: FormData) {
  await mutation(workspace, workspace + "?notice=order", (actor) => {
    marketplace().updateOrder(actor, field(form, "id"), field(form, "action"));
  });
}
