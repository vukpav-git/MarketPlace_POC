import Link from "next/link";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import { redirect } from "next/navigation";
import { marketplace, persona } from "../../../lib/server";
import { saveSellerProfile } from "./actions";
import { SubmitButton } from "../../submit-button";

export const metadata = { title: "Edit seller profile" };

export default async function EditSellerProfile({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; saved?: string }>;
}) {
  const actor = await persona();
  if (!actor) redirect("/workspace");
  const details = marketplace().sellerProfileDetails(actor.id);
  if (!details) redirect("/workspace");
  const { error, saved } = await searchParams;
  return (
    <div className="frame interior editor">
      <Link className="text-link back" href="/workspace">
        <ArrowLeft size={16} /> Back to workspace
      </Link>
      <h1>Edit seller profile</h1>
      <p className="lead">
        {details.isPublic
          ? "Your introduction and skills appear on your public profile."
          : "Your profile becomes public when you publish your first offer."}
      </p>
      <form className="panel listing-form" action={saveSellerProfile}>
        {saved && (
          <p role="status" className="alert success form-wide">
            Your public profile was updated.
          </p>
        )}
        {error && (
          <p role="alert" className="alert error form-wide">
            {error.slice(0, 280)}
          </p>
        )}
        <label className="form-wide">
          Public introduction
          <textarea
            name="bio"
            defaultValue={details.bio}
            maxLength={500}
            rows={4}
          />
        </label>
        <label className="form-wide">
          Skills
          <textarea
            name="skills"
            defaultValue={details.skills.join(", ")}
            aria-describedby="skill-hint"
            maxLength={512}
            rows={3}
          />
          <small id="skill-hint">
            Separate up to 12 skills with commas or line breaks. Each skill can
            be up to 32 characters.
          </small>
        </label>
        <div className="form-wide flex flex-wrap items-center gap-4">
          <SubmitButton className="button button-primary">
            Save profile
          </SubmitButton>
          {details.isPublic && (
            <Link className="text-link" href={"/providers/" + actor.id}>
              View public profile <ArrowUpRight size={16} />
            </Link>
          )}
        </div>
      </form>
    </div>
  );
}
