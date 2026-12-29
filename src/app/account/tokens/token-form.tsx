"use client";
import { useActionState } from "react";
import { issueAgentToken } from "../actions";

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
          Create token
        </button>
      </div>
      {state.error && (
        <p className="alert error form-wide" role="alert">
          {state.error}
        </p>
      )}
      {state.token && (
        <div className="alert success form-wide" role="status">
          <p>Copy this token now. It is shown once.</p>
          <code data-testid="agent-token">{state.token}</code>
        </div>
      )}
    </form>
  );
}
