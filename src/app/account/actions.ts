"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { isMarketError } from "../../lib/domain";
import { sessionAge } from "../../lib/identity";
import {
  accountCookie,
  accountId,
  challengeCookie,
  marketplace,
  savePersona,
} from "../../lib/server";

const field = (form: FormData, key: string) => String(form.get(key) ?? "");
const cookieOptions = { httpOnly: true, sameSite: "lax" as const, path: "/" };
const failure = (path: string, error: unknown): never => {
  if (!isMarketError(error)) throw error;
  redirect(path + "?error=" + encodeURIComponent(error.message));
};

export async function startAccount(form: FormData) {
  const register = field(form, "mode") === "register";
  const path = register ? "/account?mode=register" : "/account";
  if (await accountId()) redirect("/workspace");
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
      path +
        (register ? "&" : "?") +
        "error=" +
        encodeURIComponent(error.message),
    );
  }
  const jar = await cookies();
  jar.set(challengeCookie, challenge, { ...cookieOptions, maxAge: 300 });
  redirect("/account/verify");
}

export async function checkAccount(form: FormData) {
  const jar = await cookies();
  let session: string;
  try {
    session = marketplace().identity.verify(
      jar.get(challengeCookie)?.value ?? "",
      field(form, "code").trim(),
    );
  } catch (error) {
    return failure("/account/verify", error);
  }
  await savePersona("");
  jar.delete(challengeCookie);
  jar.set(accountCookie, session, {
    ...cookieOptions,
    maxAge: sessionAge / 1000,
  });
  redirect("/workspace");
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
