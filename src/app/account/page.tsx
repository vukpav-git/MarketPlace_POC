import Link from "next/link";
import { redirect } from "next/navigation";
import { accountId } from "../../lib/server";
import { startAccount } from "./actions";

export const metadata = { title: "Account" };

export default async function Account({
  searchParams,
}: {
  searchParams: Promise<{ mode?: string; error?: string }>;
}) {
  if (await accountId()) redirect("/workspace");
  const { mode, error } = await searchParams;
  const register = mode === "register";
  return (
    <div className="frame interior editor">
      <h1>{register ? "Create an account" : "Sign in"}</h1>
      <p className="lead">
        Use a local account to buy, sell and manage agent access.
      </p>
      <form className="panel listing-form" action={startAccount}>
        <input
          type="hidden"
          name="mode"
          value={register ? "register" : "signin"}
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
          <button className="button button-primary">
            {register ? "Create account" : "Continue"}
          </button>
        </div>
        <Link
          className="text-link form-wide"
          href={register ? "/account" : "/account?mode=register"}
        >
          {register ? "Sign in instead" : "Create an account"}
        </Link>
      </form>
    </div>
  );
}
