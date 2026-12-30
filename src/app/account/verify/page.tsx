import Link from "next/link";
import { cookies } from "next/headers";
import { challengeCookie, marketplace } from "../../../lib/server";
import {
  marketplaceReturn,
  withMarketplaceReturn,
} from "../../../lib/service-return";
import { checkAccount } from "../actions";
import { SubmitButton } from "../../submit-button";

export default async function Verify({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; returnTo?: string }>;
}) {
  const { error, returnTo } = await searchParams;
  const key = (await cookies()).get(challengeCookie)?.value;
  const code = key && marketplace().identity.demoCode(key);
  return (
    <div className="frame interior editor account-editor">
      <h1>Verify your sign-in</h1>
      <p className="lead">
        This local demo simulates MFA. Enter the one-time test code shown here.
      </p>
      {code ? (
        <form className="panel listing-form" action={checkAccount}>
          <input
            type="hidden"
            name="returnTo"
            value={marketplaceReturn(returnTo) ?? ""}
          />
          {error && (
            <p role="alert" className="alert error form-wide">
              {error.slice(0, 280)}
            </p>
          )}
          <p className="form-wide">
            Test code{" "}
            <output className="pill" aria-label="Test code">
              {code}
            </output>
          </p>
          <label className="form-wide">
            Verification code
            <input
              name="code"
              inputMode="numeric"
              autoComplete="one-time-code"
              required
              pattern="[0-9]{6}"
              maxLength={6}
            />
          </label>
          <div className="form-wide">
            <SubmitButton
              className="button button-primary"
              pendingLabel="Verifying…"
            >
              Verify sign-in
            </SubmitButton>
          </div>
        </form>
      ) : (
        <div className="empty">
          <p>This challenge has expired.</p>
          <Link
            className="text-link"
            href={withMarketplaceReturn("/account?mode=signin", returnTo)}
          >
            Sign in again
          </Link>
        </div>
      )}
    </div>
  );
}
