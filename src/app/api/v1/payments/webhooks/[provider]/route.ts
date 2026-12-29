import Stripe from "stripe";
import { marketplace } from "../../../../../../lib/server";
import { Sandbox } from "../../../../../../lib/sandbox";

export async function POST(
  request: Request,
  { params }: { params: Promise<{ provider: string }> },
) {
  const { provider } = await params;
  if (provider !== "stripe" && provider !== "paypal")
    return new Response(null, { status: 404 });
  const contentLength = Number(request.headers.get("content-length"));
  if (contentLength > 262144) return new Response(null, { status: 413 });
  const body = await request.text();
  if (body.length > 262144) return new Response(null, { status: 413 });
  let reference: string;
  const sandbox = new Sandbox();
  try {
    if (provider === "stripe") {
      const signature = request.headers.get("stripe-signature");
      const secret = process.env.STRIPE_SANDBOX_WEBHOOK_SECRET;
      if (!signature || !secret) return new Response(null, { status: 400 });
      const event = Stripe.webhooks.constructEvent(body, signature, secret);
      if (event.livemode) return new Response(null, { status: 400 });
      if (
        event.type !== "checkout.session.completed" &&
        event.type !== "checkout.session.async_payment_succeeded"
      )
        return new Response(null, { status: 204 });
      reference = event.data.object.id;
    } else {
      const webhook = process.env.PAYPAL_SANDBOX_WEBHOOK_ID;
      if (!webhook) return new Response(null, { status: 400 });
      const event = JSON.parse(body) as {
        event_type?: string;
        resource?: {
          supplementary_data?: { related_ids?: { order_id?: string } };
        };
      };
      if (!(await sandbox.verifyPayPalWebhook(event, request.headers, webhook)))
        return new Response(null, { status: 400 });
      if (event.event_type !== "PAYMENT.CAPTURE.COMPLETED")
        return new Response(null, { status: 204 });
      reference =
        event.resource?.supplementary_data?.related_ids?.order_id ?? "";
    }
  } catch {
    return new Response(null, { status: 400 });
  }
  const db = marketplace();
  const payment = db.paymentByReference(provider, reference);
  if (!payment) return new Response(null, { status: 204 });
  try {
    const receipt = await sandbox.confirm(payment, false);
    if (receipt) db.confirmSandbox(payment.id, receipt);
    return new Response(null, { status: receipt ? 204 : 503 });
  } catch {
    return new Response(null, { status: 503 });
  }
}
