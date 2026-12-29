"use server";

import { redirect } from "next/navigation";
import { isMarketError, MarketError } from "../../lib/domain";
import { accountId, marketplace } from "../../lib/server";
import { Sandbox, providerConfig } from "../../lib/sandbox";

export async function startSandbox(form: FormData) {
  const buyer = await accountId();
  if (!buyer) redirect("/account");
  const provider = form.get("provider");
  const listing = String(form.get("id") ?? "");
  if (
    (provider !== "stripe" && provider !== "paypal") ||
    !/^[\w-]{1,80}$/.test(listing)
  )
    redirect("/");
  let target: string;
  try {
    if (!providerConfig()[provider])
      throw new MarketError("This sandbox provider is not configured.");
    const origin = URL.parse(
      process.env.RELAY_APP_URL ?? "http://127.0.0.1:3000",
    );
    if (
      !origin ||
      !["http:", "https:"].includes(origin.protocol) ||
      !["localhost", "127.0.0.1", "[::1]"].includes(origin.hostname)
    ) {
      throw new MarketError("Set RELAY_APP_URL to the local browser origin.");
    }
    const db = marketplace();
    const payment = db.reserveSandbox(
      buyer,
      listing,
      String(form.get("key") ?? ""),
      provider,
    );
    if (payment.state !== "pending" || payment.expires <= Date.now()) {
      target = "/payments/" + payment.id;
    } else if (payment.url) {
      target = payment.url;
    } else {
      const pending = await new Sandbox().start(
        payment,
        origin.origin + "/payments/" + payment.id,
        origin.origin + "/payments/" + payment.id,
      );
      db.attachSandbox(payment.id, pending.reference, pending.url);
      target = pending.url;
    }
  } catch (error) {
    if (!isMarketError(error)) throw error;
    redirect(
      "/services/" + listing + "?error=" + encodeURIComponent(error.message),
    );
  }
  redirect(target);
}

export async function confirmSandboxPayment(form: FormData) {
  const buyer = await accountId();
  if (!buyer) redirect("/account");
  const id = String(form.get("id") ?? "");
  if (!/^[\w-]{1,80}$/.test(id)) redirect("/workspace");
  const db = marketplace();
  const payment = db.payment(id);
  if (payment?.buyer !== buyer) redirect("/workspace");
  let target: string;
  try {
    if (payment.state === "paid") {
      target = "/workspace?notice=sandbox#order-" + id;
    } else {
      const receipt = await new Sandbox().confirm(payment, true);
      const result = receipt && db.confirmSandbox(id, receipt);
      target =
        result === "paid"
          ? "/workspace?notice=sandbox#order-" + id
          : "/payments/" + id + "?checked=1";
    }
  } catch (error) {
    if (!isMarketError(error)) throw error;
    redirect("/payments/" + id + "?error=" + encodeURIComponent(error.message));
  }
  redirect(target);
}
