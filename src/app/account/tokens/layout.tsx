import type { ReactNode } from "react";
import { WorkspaceShell } from "../../workspace-shell";

export default function AgentLayout({ children }: { children: ReactNode }) {
  return <WorkspaceShell>{children}</WorkspaceShell>;
}
