"use client";

import { useRef } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ChevronDown,
  CreditCard,
  House,
  KeyRound,
  ReceiptText,
  ShoppingBag,
  Store,
  UserRound,
  type LucideIcon,
} from "lucide-react";
import "./workspace-shell.css";

type WorkspaceLink = {
  href: string;
  label: string;
  Icon: LucideIcon;
  accountLabel?: string;
  accountHref?: string;
};

const links: WorkspaceLink[] = [
  {
    href: "/workspace",
    label: "Overview",
    accountLabel: "Activity",
    Icon: House,
  },
  {
    href: "/workspace/buying",
    accountHref: "/account#buying",
    label: "Buying",
    Icon: ShoppingBag,
  },
  {
    href: "/workspace/selling",
    accountHref: "/account#selling",
    label: "Selling",
    Icon: Store,
  },
  {
    href: "/workspace/selling/sales",
    label: "Sales history",
    Icon: ReceiptText,
  },
  {
    href: "/workspace/selling/billing",
    label: "Plan and billing",
    Icon: CreditCard,
  },
  { href: "/account/tokens", label: "Agent access", Icon: KeyRound },
];

export function WorkspaceNavigation({ hasAccount }: { hasAccount: boolean }) {
  const path = usePathname();
  const disclosure = useRef<HTMLDetailsElement>(null);
  const summary = useRef<HTMLElement>(null);
  const items = links.filter(
    ({ href }) => hasAccount || href !== "/account/tokens",
  );
  const navigationItems = hasAccount
    ? [{ href: "/account", label: "My account", Icon: UserRound }, ...items]
    : items;
  const active = navigationItems.findLast(
    ({ href }) =>
      path === href || (href !== "/workspace" && path.startsWith(href + "/")),
  )?.href;

  function close() {
    if (disclosure.current?.open) {
      disclosure.current.open = false;
      summary.current?.focus();
    }
  }

  const navigation = (
    <nav aria-label="Workspace navigation">
      {navigationItems.map(
        ({ href, accountHref, label, accountLabel, Icon }) => (
          <Link
            key={href}
            href={hasAccount && accountHref ? accountHref : href}
            aria-current={
              active === href
                ? path === href
                  ? "page"
                  : "location"
                : undefined
            }
            onClick={close}
          >
            <Icon size={17} aria-hidden="true" />
            {hasAccount && accountLabel ? accountLabel : label}
          </Link>
        ),
      )}
    </nav>
  );

  return (
    <aside className="workspace-sidebar">
      <div className="workspace-navigation-desktop">{navigation}</div>
      <details
        ref={disclosure}
        className="workspace-disclosure"
        onKeyDown={(event) => {
          if (event.key === "Escape" && disclosure.current?.open) {
            event.preventDefault();
            close();
          }
        }}
      >
        <summary ref={summary}>
          Workspace navigation <ChevronDown size={16} aria-hidden="true" />
        </summary>
        {navigation}
      </details>
    </aside>
  );
}
