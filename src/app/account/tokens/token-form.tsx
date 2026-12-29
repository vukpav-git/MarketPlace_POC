"use client";
import { useActionState, useState } from "react";
import { Copy } from "lucide-react";
import { issueAgentToken } from "../actions";

function TokenReveal({ token }: { token: string }) {
  const [message, setMessage] = useState("");

  async function copy() {
    try {
      await navigator.clipboard.writeText(token);
      setMessage("Token copied.");
    } catch {
      setMessage("Copy failed. Select the token to copy it manually.");
    }
  }

  return (
    <div className="alert success form-wide">
      <p>Copy this token now. It is shown once.</p>
      <code
        className="mt-2 block select-all wrap-anywhere"
        data-testid="agent-token"
      >
        {token}
      </code>
      <button
        type="button"
        className="button button-outline mt-3"
        onClick={copy}
      >
        <Copy size={16} aria-hidden="true" /> Copy token
      </button>
      <p className={message ? "mt-2" : ""} role="status">
        {message}
      </p>
    </div>
  );
}

export function TokenForm({ scopes }: { scopes: readonly string[] }) {
  const [state, submit, pending] = useActionState(issueAgentToken, {});
  return (
    <form action={submit} className="panel listing-form">
      <label className="form-wide">
        Token name
        <input name="name" required maxLength={70} />
      </label>
      <fieldset className="form-wide mb-2">
        <legend className="mb-2 font-bold">Permissions</legend>
        <div className="grid gap-1 sm:grid-cols-2">
          {scopes.map((scope) => (
            <label className="flex! min-h-9 items-center gap-2!" key={scope}>
              <input
                className="min-h-0!"
                type="checkbox"
                name="scope"
                value={scope}
              />
              {scope}
            </label>
          ))}
        </div>
      </fieldset>
      <label className="form-wide">
        Confirm account password
        <input
          type="password"
          name="password"
          required
          autoComplete="current-password"
          maxLength={128}
        />
      </label>
      <div className="form-wide">
        <button className="button button-primary" disabled={pending}>
          {pending ? "Creating token…" : "Create token"}
        </button>
      </div>
      {state.error && (
        <p className="alert error form-wide" role="alert">
          {state.error}
        </p>
      )}
      {state.token && <TokenReveal key={state.token} token={state.token} />}
    </form>
  );
}
