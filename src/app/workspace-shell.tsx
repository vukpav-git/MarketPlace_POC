import type { ReactNode } from "react";
import { accountId } from "../lib/server";
import { WorkspaceNavigation } from "./workspace-navigation";

export async function WorkspaceShell({ children }: { children: ReactNode }) {
  const account = await accountId();
  return (
    <div className="frame workspace-shell">
      <WorkspaceNavigation hasAccount={Boolean(account)} />
      <div className="workspace-content">{children}</div>
    </div>
  );
}
