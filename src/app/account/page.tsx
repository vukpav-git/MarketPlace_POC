import Link from "next/link";
import { redirect } from "next/navigation";
import { accountId } from "../../lib/server";
import {
  marketplaceReturn,
  withMarketplaceReturn,
} from "../../lib/service-return";
import { startAccount } from "./actions";
import { SubmitButton } from "../submit-button";

export const metadata = { title: "Account" };

export default async function Account({
  searchParams,
}: {
  searchParams: Promise<{ mode?: string; error?: string; returnTo?: string }>;
}) {
  const { mode, error, returnTo } = await searchParams;
  if (await accountId()) redirect(marketplaceReturn(returnTo) ?? "/workspace");
  const buyer = mode === "buyer";
  const register = buyer || mode === "register";
  return (
    <div className="frame interior editor account-editor">
      <h1>
        {buyer
          ? "Create a buyer account"
          : register
            ? "Create an account"
            : "Sign in"}
      </h1>
      <p className="lead">
        {buyer
          ? "Order services and share feedback after delivery is complete."
          : "Use a local account to buy, sell and manage agent access."}
      </p>
      <form className="panel listing-form" action={startAccount}>
        <input
          type="hidden"
          name="mode"
          value={buyer ? "buyer" : register ? "register" : "signin"}
        />
        <input
          type="hidden"
          name="returnTo"
          value={marketplaceReturn(returnTo) ?? ""}
        />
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
            register
              ? "/account"
              : returnTo
                ? "/account?mode=buyer"
                : "/account?mode=register",
            returnTo,
          )}
        >
          {register ? "Sign in instead" : "Create an account"}
        </Link>
      </form>
    </div>
  );
}
