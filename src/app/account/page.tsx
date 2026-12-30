import Link from "next/link";
import { redirect } from "next/navigation";
import { accountId, accountProfile, demoEnabled } from "../../lib/server";
import {
  marketplaceReturn,
  withMarketplaceReturn,
} from "../../lib/service-return";
import { startAccount } from "./actions";
import { SubmitButton } from "../submit-button";
import { AccountOverview } from "./account-overview";

export const metadata = { title: "Account" };

export default async function Account({
  searchParams,
}: {
  searchParams: Promise<{ mode?: string; error?: string; returnTo?: string }>;
}) {
  const { mode, error, returnTo } = await searchParams;
  const destination = marketplaceReturn(returnTo);
  const [profile, account] = await Promise.all([accountProfile(), accountId()]);
  if (profile && (account || (!mode && !destination))) {
    if (destination) redirect(destination);
    return <AccountOverview profile={profile} demo={!account} />;
  }
  const register = mode === "register" || mode === "buyer";
  return (
    <div className="frame interior editor account-editor">
      <h1>{register ? "Create an account" : "Sign in"}</h1>
      <p className="lead">Use one Relay account to buy and sell services.</p>
      <form className="panel listing-form" action={startAccount}>
        <input
          type="hidden"
          name="mode"
          value={register ? "register" : "signin"}
        />
        <input type="hidden" name="returnTo" value={destination ?? ""} />
        {error && (
          <p className="alert error form-wide" role="alert">
            {error.slice(0, 280)}
          </p>
        )}
        {register && (
          <label className="form-wide">
            Display name
            <input
              name="name"
              required
              minLength={2}
              maxLength={70}
              autoComplete="nickname"
            />
          </label>
        )}
        <label className="form-wide">
          Email
          <input
            name="email"
            type="email"
            required
            maxLength={254}
            autoComplete="email"
          />
        </label>
        <label className="form-wide">
          Password
          <input
            name="password"
            type="password"
            required
            minLength={register ? 12 : undefined}
            maxLength={128}
            autoComplete={register ? "new-password" : "current-password"}
          />
        </label>
        <div className="form-wide">
          <SubmitButton
            className="button button-primary"
            pendingLabel="Starting verification…"
          >
            {register ? "Create account" : "Continue"}
          </SubmitButton>
        </div>
        <Link
          className="text-link form-wide"
          href={withMarketplaceReturn(
            register ? "/account" : "/account?mode=register",
            destination,
          )}
        >
          {register ? "Sign in instead" : "Create an account"}
        </Link>
      </form>
      {demoEnabled() && (
        <Link
          className="text-link mt-4"
          href={withMarketplaceReturn("/workspace", destination)}
        >
          Choose a demo profile
        </Link>
      )}
    </div>
  );
}
