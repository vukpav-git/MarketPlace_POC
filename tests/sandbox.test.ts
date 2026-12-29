import assert from "node:assert/strict";
import { test } from "node:test";
import { providerConfig, Sandbox, type Payment } from "../src/lib/sandbox.ts";
import { Marketplace } from "../src/lib/sqlite.ts";

test("Stripe test integration binds the receipt, pins the endpoint and rejects live configuration", async () => {
  assert.equal(
    providerConfig({
      STRIPE_SANDBOX_SECRET: ["sk", "live", "fixture"].join("_"),
    }).stripe,
    undefined,
  );
  const payment: Payment = {
    id: "checkout",
    provider: "stripe",
    buyer: "buyer",
    listing: "workflow",
    title: "Test",
    total: 62000,
    expires: Date.now() + 2_000_000,
    state: "pending",
    reference: "cs_test_fixture",
    url: null,
  };
  const calls: string[] = [];
  const stripe = new Sandbox(
    { stripe: ["sk", "test", "fixture"].join("_"), paypal: undefined },
    async (url, init) => {
      calls.push(String(url));
      if (init?.method === "POST") {
        assert.equal(
          new Headers(init.headers).get("Idempotency-Key"),
          payment.id,
        );
        assert.equal(
          (init.body as URLSearchParams).get(
            "line_items[0][price_data][unit_amount]",
          ),
          "62000",
        );
        return Response.json({
          id: payment.reference,
          url: "https://checkout.stripe.com/example",
          livemode: false,
        });
      }
      return Response.json({
        id: payment.reference,
        livemode: false,
        status: "complete",
        payment_status: "paid",
        client_reference_id: payment.id,
        amount_total: 62000,
        currency: "usd",
      });
    },
  );
  assert.equal(
    (
      await stripe.start(
        payment,
        "http://localhost/success",
        "http://localhost/cancel",
      )
    ).reference,
    payment.reference,
  );
  assert.deepEqual(await stripe.confirm(payment, false), {
    checkout: payment.id,
    reference: payment.reference,
    cents: 62000,
    currency: "USD",
  });
  assert.deepEqual(calls, [
    "https://api.stripe.com/v1/checkout/sessions",
    "https://api.stripe.com/v1/checkout/sessions/cs_test_fixture",
  ]);
});

test("PayPal uses sandbox OAuth, captures only approved orders and checks receipt amounts", async () => {
  const payment: Payment = {
    id: "checkout",
    provider: "paypal",
    buyer: "buyer",
    listing: "workflow",
    title: "Test",
    total: 62000,
    expires: Date.now() + 2_000_000,
    state: "pending",
    reference: "SANDBOXORDER",
    url: null,
  };
  let captured = false;
  const paypal = new Sandbox(
    { stripe: undefined, paypal: { id: "client", secret: "fixture" } },
    async (url, init) => {
      const endpoint = new URL(String(url));
      assert.equal(endpoint.origin, "https://api-m.sandbox.paypal.com");
      if (endpoint.pathname.endsWith("/token"))
        return Response.json({ access_token: "temporary" });
      if (endpoint.pathname.endsWith("/capture")) {
        captured = true;
        return Response.json({ status: "COMPLETED" });
      }
      if (init?.method === "POST")
        return Response.json({
          id: payment.reference,
          links: [
            {
              rel: "payer-action",
              href: "https://www.sandbox.paypal.com/checkoutnow",
            },
          ],
        });
      return Response.json({
        id: payment.reference,
        status: captured ? "COMPLETED" : "APPROVED",
        purchase_units: [
          {
            custom_id: payment.id,
            amount: { value: "620.00", currency_code: "USD" },
            payments: {
              captures: captured
                ? [
                    {
                      status: "COMPLETED",
                      amount: { value: "620.00", currency_code: "USD" },
                    },
                  ]
                : [],
            },
          },
        ],
      });
    },
  );
  assert.equal(
    (
      await paypal.start(
        payment,
        "http://localhost/success",
        "http://localhost/cancel",
      )
    ).reference,
    payment.reference,
  );
  assert.equal(await paypal.confirm(payment, false), undefined);
  assert.equal(captured, false);
  assert.deepEqual(await paypal.confirm(payment, true), {
    reference: payment.reference,
    checkout: payment.id,
    cents: 62000,
    currency: "USD",
  });
});

test("sandbox reservation and verification preserve capacity and create exactly one order", async (t) => {
  const db = new Marketplace(":memory:");
  try {
    db.seed();
    const buyer = await db.identity.register(
      "Sandbox Buyer",
      "sandbox@example.test",
      "sample-sandbox-password",
    );
    const item = db.listing("workflow");
    assert.ok(item);
    const payment = db.reserveSandbox(buyer, item.id, "try", "stripe");
    assert.equal(
      db.reserveSandbox(buyer, item.id, "try", "stripe").id,
      payment.id,
    );
    assert.throws(
      () => db.reserveSandbox(buyer, item.id, "try", "paypal"),
      /already used/i,
    );
    assert.equal(db.pendingPayments(buyer).length, 1);
    assert.equal(db.listing(item.id)?.available, item.available - 1);
    assert.equal(db.orders(buyer).length, 0);
    const receipt = {
      checkout: payment.id,
      reference: "cs_test_demo",
      cents: item.price,
      currency: "USD",
    };
    db.attachSandbox(
      payment.id,
      receipt.reference,
      "https://checkout.stripe.com/fixture",
    );
    assert.equal(
      db.paymentByReference("stripe", receipt.reference)?.id,
      payment.id,
    );
    assert.throws(
      () => db.confirmSandbox(payment.id, { ...receipt, cents: 5 }),
      /match/i,
    );
    assert.equal(db.confirmSandbox(payment.id, receipt), "paid");
    assert.equal(db.confirmSandbox(payment.id, receipt), "paid");
    assert.equal(db.orders(buyer).length, 1);
    assert.throws(() => db.updateOrder(buyer, payment.id, "cancel"), /refund/i);
    const late = db.reserveSandbox(buyer, item.id, "late", "paypal");
    db.attachSandbox(
      late.id,
      "ORDERLATE",
      "https://www.sandbox.paypal.com/fixture",
    );
    t.mock.method(Date, "now", () => late.expires + 1);
    assert.equal(
      db.confirmSandbox(late.id, {
        ...receipt,
        checkout: late.id,
        reference: "ORDERLATE",
      }),
      "review",
    );
    assert.equal(db.orders(buyer).length, 1);
  } finally {
    db.close();
  }
});
