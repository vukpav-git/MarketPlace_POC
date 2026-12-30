import Link from "next/link";
import { redirect } from "next/navigation";
import { scopes } from "../../../lib/identity";
import { accountId, marketplace } from "../../../lib/server";
import { revokeAgentToken } from "../actions";
import { TokenForm } from "./token-form";
import { SubmitButton } from "../../submit-button";

export default async function Tokens() {
  const account = await accountId();
  if (!account) redirect("/account");
  const tokens = marketplace().identity.tokens(account);
  return (
    <div className="frame interior editor">
      <Link className="text-link back" href="/workspace">
        Back to workspace
      </Link>
      <h1>Agent tokens</h1>
      <p className="lead">
        Give an agent specific listing permissions. Tokens expire after 30 days.
      </p>
      <TokenForm scopes={scopes} />
      <section className="workspace-section">
        <h2>Issued tokens</h2>
        <div className="workspace-list mt-3">
          {tokens.length === 0 && <p className="empty">No tokens issued.</p>}
          {tokens.map((token) => (
            <article
              key={token.id}
              className="panel order-row order-row--tools"
            >
              <div>
                <h3>{token.name}</h3>
                <p className="muted">{token.scopes}</p>
                <p className="muted">
                  Expires {new Date(token.expires).toISOString().slice(0, 10)}
                  {token.lastUsed &&
                    " · Last used " +
                      new Date(token.lastUsed).toISOString().slice(0, 10)}
                </p>
              </div>
              {token.revoked ? (
                <span className="pill row-actions">Revoked</span>
              ) : (
                <form action={revokeAgentToken} className="row-actions">
                  <input type="hidden" name="id" value={token.id} />
                  <SubmitButton
                    className="button button-outline"
                    pendingLabel="Revoking…"
                  >
                    Revoke
                  </SubmitButton>
                </form>
              )}
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
