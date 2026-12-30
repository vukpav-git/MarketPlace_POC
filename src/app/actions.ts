"use server";

import { redirect } from "next/navigation";
import { isMarketError, MarketError, type ListingInput } from "../lib/domain";
import { marketplace, persona, switchDemoAccount } from "../lib/server";
import { marketplaceReturn, serviceReturn } from "../lib/service-return";

const field = (form: FormData, key: string) => String(form.get(key) ?? "");
const workspace = "/workspace";

function usdCents(value: string) {
  const price = value.trim();
  if (!/^\d{1,6}(\.\d{1,2})?$/.test(price))
    throw new MarketError("Enter a valid USD amount.");
  return Math.round(Number(price) * 100);
}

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
    if (!isMarketError(error)) throw error;
    redirect(path + "?error=" + encodeURIComponent(error.message));
  }
  redirect(done);
}

export async function choosePersona(form: FormData) {
  try {
    await switchDemoAccount(field(form, "persona"));
  } catch (error) {
    if (!isMarketError(error)) throw error;
    redirect(workspace + "?error=" + encodeURIComponent(error.message));
  }
  redirect(marketplaceReturn(field(form, "returnTo")) ?? workspace);
}

export async function publishListing(form: FormData) {
  await mutation("/workspace/new", workspace + "?notice=published", (actor) => {
    const pricing = field(form, "pricing") || "fixed";
    if (pricing !== "fixed" && pricing !== "auction")
      throw new MarketError("Choose a pricing type.");
    marketplace().publish(
      actor,
      {
        title: field(form, "title"),
        description: field(form, "description"),
        category: field(form, "category") as ListingInput["category"],
        model: field(form, "model") as ListingInput["model"],
        price: usdCents(field(form, "price")),
        capacity: Number(field(form, "capacity")),
        days: Number(field(form, "days")),
        sessions: Number(field(form, "sessions")),
        featured: false,
      },
      pricing,
    );
  });
}

export async function placeAuctionBid(form: FormData) {
  const path = serviceReturn("/services/" + field(form, "id"));
  if (!path) redirect("/");
  await mutation(path, path + "?notice=bid", (actor) => {
    marketplace().placeBid(
      actor,
      field(form, "id"),
      usdCents(field(form, "amount")),
    );
  });
}

export async function claimAuction(form: FormData) {
  const id = field(form, "id");
  const path = serviceReturn("/services/" + id);
  if (!path) redirect("/");
  const buyer = await persona();
  if (!buyer) redirect(workspace);
  let order: string;
  try {
    order = marketplace().claimAuction(
      buyer.id,
      id,
      field(form, "paymentMethod"),
    );
  } catch (error) {
    if (!isMarketError(error)) throw error;
    redirect(path + "?error=" + encodeURIComponent(error.message));
  }
  redirect(workspace + "?notice=auction#order-" + order);
}

export async function changeListingState(form: FormData) {
  const sellerDashboard = field(form, "origin") === "seller-dashboard";
  const path = sellerDashboard ? "/workspace/selling" : workspace;
  await mutation(
    path,
    path + "?notice=listing" + (sellerDashboard ? "#offers" : ""),
    (actor) => {
      marketplace().setListingState(
        actor,
        field(form, "id"),
        field(form, "state"),
      );
    },
  );
}

export async function buyListing(form: FormData) {
  const id = field(form, "id");
  if (!/^[a-z0-9-]+$/.test(id)) redirect("/");
  const actor = await persona();
  if (!actor) redirect(workspace);
  let order: string;
  try {
    order = marketplace().checkout(
      actor.id,
      id,
      field(form, "key"),
      field(form, "paymentMethod"),
    );
  } catch (error) {
    if (!isMarketError(error)) throw error;
    redirect("/services/" + id + "?error=" + encodeURIComponent(error.message));
  }
  redirect(workspace + "?notice=checkout#order-" + order);
}

export async function changeOrder(form: FormData) {
  const buying = field(form, "origin") === "buyer";
  const path = buying ? "/workspace/buying/purchases" : workspace;
  await mutation(
    path,
    path + (buying ? "?notice=updated" : "?notice=order"),
    (actor) => {
      marketplace().updateOrder(
        actor,
        field(form, "id"),
        field(form, "action"),
      );
    },
  );
}
