import Link from "next/link";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { redirect } from "next/navigation";
import { categories, models } from "../../../lib/domain";
import { persona } from "../../../lib/server";
import { publishListing } from "../../actions";
import { PricingFields } from "./pricing-fields";
import { SubmitButton } from "../../submit-button";

export const metadata = { title: "Publish a service" };

export default async function NewListing({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const actor = await persona();
  if (!actor) redirect("/workspace");
  const { error } = await searchParams;
  return (
    <div className="frame interior editor">
      <Link className="text-link back" href="/workspace">
        <ArrowLeft size={16} /> Back to workspace
      </Link>
      <h1>Publish a service</h1>
      <p className="lead">
        List a service as {actor.name}. Published listings appear in the public
        catalog.
      </p>
      <form className="panel listing-form" action={publishListing}>
        {error && (
          <p role="alert" className="alert error form-wide">
            {error.slice(0, 280)}
          </p>
        )}
        <fieldset className="form-section form-wide">
          <legend>Service details</legend>
          <label className="form-wide">
            Service title
            <input name="title" required minLength={5} maxLength={90} />
          </label>
          <label>
            Category
            <select name="category">
              {Object.entries(categories).map(([id, name]) => (
                <option key={id} value={id}>
                  {name}
                </option>
              ))}
            </select>
          </label>
          <label>
            Delivery model
            <select name="model">
              {models.map((model) => (
                <option key={model}>{model}</option>
              ))}
            </select>
          </label>
          <label className="form-wide">
            Description
            <textarea
              name="description"
              required
              minLength={20}
              maxLength={1600}
              rows={4}
            />
          </label>
        </fieldset>
        <fieldset className="form-section form-wide">
          <legend>Pricing and availability</legend>
          <PricingFields />
        </fieldset>
        <fieldset className="form-section form-wide">
          <legend>Delivery</legend>
          <label>
            Delivery days
            <input
              name="days"
              type="number"
              min="1"
              max="365"
              defaultValue="7"
              required
            />
          </label>
          <label>
            Included sessions
            <input
              name="sessions"
              type="number"
              min="0"
              max="60"
              defaultValue="0"
              required
              aria-describedby="session-hint"
            />
            <small id="session-hint">
              Set to zero for models other than Sessions.
            </small>
          </label>
        </fieldset>
        <div className="form-wide">
          <SubmitButton
            className="button button-primary"
            pendingLabel="Publishing service…"
          >
            Publish service <ArrowRight size={17} />
          </SubmitButton>
        </div>
      </form>
    </div>
  );
}
