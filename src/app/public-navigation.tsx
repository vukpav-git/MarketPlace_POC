"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export function PublicNavigation() {
  const path = usePathname();
  return (
    <nav className="nav" aria-label="Main navigation">
      <Link href="/#services" aria-current={path === "/" ? "page" : undefined}>
        Explore
      </Link>
      <Link href="/plans" aria-current={path === "/plans" ? "page" : undefined}>
        Seller plans
      </Link>
    </nav>
  );
}
