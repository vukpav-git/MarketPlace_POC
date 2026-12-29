import { MarketError } from "./domain.ts";

export type Provider = "stripe" | "paypal";
export interface Payment {
  id: string;
  provider: Provider;
  buyer: string;
  listing: string;
  title: string;
  total: number;
  expires: number;
  state: "pending" | "paid" | "review";
  reference: string | null;
  url: string | null;
}
export interface Confirmation {
  reference: string;
  checkout: string;
  cents: number;
  currency: string;
}
type Json = Record<string, unknown>;
const object = (value: unknown): Json =>
  value && typeof value === "object" && !Array.isArray(value)
    ? (value as Json)
    : {};
const first = (value: unknown): Json =>
  Array.isArray(value) ? object(value[0]) : {};
const field = (value: unknown) => (typeof value === "string" ? value : "");
const error = () =>
  new MarketError(
    "Sandbox provider request failed. Retry or check the configured credentials.",
  );

export const providerNames = {
  stripe: "Stripe test checkout",
  paypal: "PayPal Sandbox",
};

export function reservationExpired(payment: Payment) {
  return payment.expires <= Date.now();
}

export function providerConfig(
  env: Record<string, string | undefined> = process.env,
) {
  return {
    stripe: /^sk_test_[A-Za-z0-9]+$/.test(env.STRIPE_SANDBOX_SECRET ?? "")
      ? env.STRIPE_SANDBOX_SECRET
      : undefined,
    paypal:
      env.PAYPAL_SANDBOX_CLIENT_ID && env.PAYPAL_SANDBOX_CLIENT_SECRET
        ? {
            id: env.PAYPAL_SANDBOX_CLIENT_ID,
            secret: env.PAYPAL_SANDBOX_CLIENT_SECRET,
          }
        : undefined,
  };
}

const stripeBase = "https://api.stripe.com";
const paypalBase = "https://api-m.sandbox.paypal.com";

export class Sandbox {
  private config: ReturnType<typeof providerConfig>;
  private request: typeof fetch;
  constructor(config = providerConfig(), request = fetch) {
    this.config = config;
    this.request = request;
  }

  private async json(origin: string, path: string, init?: RequestInit) {
    try {
      const response = await this.request(origin + path, {
        ...init,
        redirect: "error",
        signal: AbortSignal.timeout(12_000),
      });
      if (!response.ok) throw error();
      return object(await response.json());
    } catch {
      throw error();
    }
  }

  private stripe(path: string, data?: URLSearchParams, key?: string) {
    if (!this.config.stripe)
      throw new MarketError("Stripe test checkout is not configured.");
    const headers = new Headers({
      Authorization: "Bearer " + this.config.stripe,
    });
    if (key) headers.set("Idempotency-Key", key);
    return this.json(stripeBase, path, {
      headers,
      method: data ? "POST" : "GET",
      body: data,
    });
  }

  private async paypal(path: string, data?: Json, key?: string) {
    const config = this.config.paypal;
    if (!config) throw new MarketError("PayPal Sandbox is not configured.");
    const auth = await this.json(paypalBase, "/v1/oauth2/token", {
      method: "POST",
      headers: {
        Authorization:
          "Basic " +
          Buffer.from(config.id + ":" + config.secret).toString("base64"),
      },
      body: new URLSearchParams({ grant_type: "client_credentials" }),
    });
    const token = field(auth.access_token);
    if (!token) throw error();
    const headers = new Headers({ Authorization: "Bearer " + token });
    if (data) headers.set("Content-Type", "application/json");
    if (key) headers.set("PayPal-Request-Id", key);
    return this.json(paypalBase, path, {
      headers,
      method: data ? "POST" : "GET",
      body: data ? JSON.stringify(data) : undefined,
    });
  }

  async start(payment: Payment, returnUrl: string, cancelUrl: string) {
    if (payment.provider === "stripe") {
      const session = await this.stripe(
        "/v1/checkout/sessions",
        new URLSearchParams({
          mode: "payment",
          success_url: returnUrl,
          cancel_url: cancelUrl,
          client_reference_id: payment.id,
          expires_at: String(Math.floor(payment.expires / 1000)),
          "payment_method_types[0]": "card",
          "line_items[0][quantity]": "1",
          "line_items[0][price_data][currency]": "usd",
          "line_items[0][price_data][unit_amount]": String(payment.total),
          "line_items[0][price_data][product_data][name]": payment.title,
        }),
        payment.id,
      );
      return checkoutLink(
        field(session.id),
        field(session.url),
        /^cs_test_[\w]+$/,
        "https://checkout.stripe.com",
        session.livemode === false,
      );
    }
    const order = await this.paypal(
      "/v2/checkout/orders",
      {
        intent: "CAPTURE",
        purchase_units: [
          {
            reference_id: payment.id,
            custom_id: payment.id,
            amount: {
              currency_code: "USD",
              value: (payment.total / 100).toFixed(2),
            },
          },
        ],
        payment_source: {
          paypal: {
            experience_context: {
              return_url: returnUrl,
              cancel_url: cancelUrl,
              user_action: "PAY_NOW",
            },
          },
        },
      },
      payment.id,
    );
    const links: unknown[] = Array.isArray(order.links) ? order.links : [];
    const approval = links
      .map(object)
      .find((link) => link.rel === "payer-action" || link.rel === "approve");
    return checkoutLink(
      field(order.id),
      field(approval?.href),
      /^[A-Z0-9-]{8,40}$/,
      "https://www.sandbox.paypal.com",
      true,
    );
  }

  async confirm(
    payment: Payment,
    capture: boolean,
  ): Promise<Confirmation | undefined> {
    if (!payment.reference) return undefined;
    if (payment.provider === "stripe") {
      if (!/^cs_test_[\w]+$/.test(payment.reference)) throw error();
      const session = await this.stripe(
        "/v1/checkout/sessions/" + payment.reference,
      );
      if (session.livemode !== false || session.id !== payment.reference)
        throw error();
      if (session.payment_status !== "paid" || session.status !== "complete")
        return undefined;
      return {
        reference: payment.reference,
        checkout: field(session.client_reference_id),
        cents: Number(session.amount_total),
        currency: field(session.currency).toUpperCase(),
      };
    }
    if (!/^[A-Z0-9-]{8,40}$/.test(payment.reference)) throw error();
    const path = "/v2/checkout/orders/" + payment.reference;
    let order = await this.paypal(path);
    const unit = first(order.purchase_units);
    const intended = object(unit.amount);
    if (
      order.id !== payment.reference ||
      unit.custom_id !== payment.id ||
      intended.currency_code !== "USD" ||
      paypalCents(intended.value) !== payment.total
    )
      throw error();
    if (
      order.status === "APPROVED" &&
      capture &&
      payment.expires > Date.now()
    ) {
      await this.paypal(
        path + "/capture",
        {},
        "cap-" + payment.id.slice(0, 32),
      );
      order = await this.paypal(path);
    }
    if (order.status !== "COMPLETED") return undefined;
    const captured = first(
      object(first(order.purchase_units).payments).captures,
    );
    if (captured.status !== "COMPLETED") return undefined;
    const amount = object(captured.amount);
    return {
      reference: field(order.id),
      checkout: field(first(order.purchase_units).custom_id),
      cents: paypalCents(amount.value),
      currency: field(amount.currency_code),
    };
  }

  async verifyPayPalWebhook(event: Json, headers: Headers, webhookId: string) {
    const verification = await this.paypal(
      "/v1/notifications/verify-webhook-signature",
      {
        transmission_id: headers.get("paypal-transmission-id"),
        transmission_time: headers.get("paypal-transmission-time"),
        transmission_sig: headers.get("paypal-transmission-sig"),
        cert_url: headers.get("paypal-cert-url"),
        auth_algo: headers.get("paypal-auth-algo"),
        webhook_id: webhookId,
        webhook_event: event,
      },
    );
    return verification.verification_status === "SUCCESS";
  }
}

function paypalCents(value: unknown) {
  const string = field(value);
  return /^\d{1,7}\.\d{2}$/.test(string)
    ? Number(string.replace(".", ""))
    : NaN;
}

function checkoutLink(
  reference: string,
  url: string,
  pattern: RegExp,
  origin: string,
  valid: boolean,
) {
  if (!valid || !pattern.test(reference) || URL.parse(url)?.origin !== origin)
    throw error();
  return { reference, url };
}
