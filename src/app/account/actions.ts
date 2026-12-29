"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { isMarketError } from "../../lib/domain";
import { sessionAge } from "../../lib/identity";
import {
  marketplaceReturn,
  withMarketplaceReturn,
} from "../../lib/service-return";
import {
  accountCookie,
  accountId,
  challengeCookie,
  marketplace,
  savePersona,
} from "../../lib/server";

const field = (form: FormData, key: string) => String(form.get(key) ?? "");
const cookieOptions = { httpOnly: true, sameSite: "lax" as const, path: "/" };
export async function startAccount(form: FormData) {
  const mode = field(form, "mode");
  const register = mode === "register" || mode === "buyer";
  const path = register ? "/account?mode=" + mode : "/account";
  const returnTo = marketplaceReturn(field(form, "returnTo"));
  if (await accountId()) redirect(returnTo ?? "/workspace");
  const identity = marketplace().identity;
  const email = field(form, "email");
  const password = field(form, "password");
  let challenge: string;
  try {
    challenge = register
      ? identity.challenge(
          await identity.register(field(form, "name"), email, password),
        )
      : await identity.signIn(email, password);
  } catch (error) {
    if (!isMarketError(error)) throw error;
    redirect(
      withMarketplaceReturn(
        path +
          (register ? "&" : "?") +
          "error=" +
          encodeURIComponent(error.message),
        returnTo,
      ),
    );
  }
  const jar = await cookies();
  jar.set(challengeCookie, challenge, { ...cookieOptions, maxAge: 300 });
  redirect(withMarketplaceReturn("/account/verify", returnTo));
}

export async function checkAccount(form: FormData) {
  const returnTo = marketplaceReturn(field(form, "returnTo"));
  const jar = await cookies();
  let session: string;
  try {
    session = marketplace().identity.verify(
      jar.get(challengeCookie)?.value ?? "",
      field(form, "code").trim(),
    );
  } catch (error) {
    if (!isMarketError(error)) throw error;
    redirect(
      withMarketplaceReturn(
        "/account/verify?error=" + encodeURIComponent(error.message),
        returnTo,
      ),
    );
  }
  await savePersona("");
  jar.delete(challengeCookie);
  jar.set(accountCookie, session, {
    ...cookieOptions,
    maxAge: sessionAge / 1000,
  });
  redirect(returnTo ?? "/workspace");
}

export async function signOutAccount() {
  const jar = await cookies();
  const token = jar.get(accountCookie)?.value;
  if (token) marketplace().identity.signOut(token);
  jar.delete(accountCookie);
  jar.delete(challengeCookie);
  await savePersona("");
  redirect("/account");
}

export async function issueAgentToken(
  _previous: { token?: string; error?: string },
  form: FormData,
): Promise<{ token?: string; error?: string }> {
  const account = await accountId();
  if (!account) return { error: "Sign in to manage tokens." };
  try {
    return {
      token: await marketplace().identity.createToken(
        account,
        field(form, "name"),
        form.getAll("scope").map(String),
        field(form, "password"),
      ),
    };
  } catch (error) {
    if (!isMarketError(error)) throw error;
    return { error: error.message };
  }
}

export async function revokeAgentToken(form: FormData) {
  const account = await accountId();
  if (!account) redirect("/account");
  marketplace().identity.revokeToken(account, field(form, "id"));
  redirect("/account/tokens");
}
