"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export function PublicNavigation({
  showWorkspace,
}: {
  showWorkspace: boolean;
}) {
  const path = usePathname();
  return (
    <nav className="nav" aria-label="Main navigation">
      <Link href="/#services" aria-current={path === "/" ? "page" : undefined}>
        Explore
      </Link>
      <Link href="/plans" aria-current={path === "/plans" ? "page" : undefined}>
        Seller plans
      </Link>
      {showWorkspace && (
        <Link
          href="/workspace"
          aria-current={path === "/workspace" ? "page" : undefined}
        >
          Workspace
        </Link>
      )}
    </nav>
  );
}
