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
} from "lucide-react";
import "./workspace-shell.css";

const links = [
  { href: "/workspace", label: "Overview", Icon: House },
  { href: "/workspace/buying", label: "Buying", Icon: ShoppingBag },
  { href: "/workspace/selling", label: "Selling", Icon: Store },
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
  const active = items.findLast(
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
      {items.map(({ href, label, Icon }) => (
        <Link
          key={href}
          href={href}
          aria-current={
            active === href ? (path === href ? "page" : "location") : undefined
          }
          onClick={close}
        >
          <Icon size={17} aria-hidden="true" />
          {label}
        </Link>
      ))}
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
