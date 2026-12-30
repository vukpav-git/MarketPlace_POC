"use client";

import { Bell, ChevronRight } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef } from "react";
import type { ActivityItem } from "../lib/activity";

const date = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  timeZone: "UTC",
});

function ActivityList({
  items,
  close,
}: {
  items: ActivityItem[];
  close: () => void;
}) {
  return (
    <ul>
      {items.map((item) => (
        <li key={item.href}>
          <Link href={item.href} onClick={close}>
            <span className="notification-copy">
              <strong>{item.label}</strong>
              <span>{item.title}</span>
              {item.at > 0 && (
                <time dateTime={new Date(item.at).toISOString()}>
                  {date.format(item.at)}
                </time>
              )}
            </span>
            <ChevronRight size={16} aria-hidden="true" />
          </Link>
        </li>
      ))}
    </ul>
  );
}

export function Notifications({ items }: { items: ActivityItem[] }) {
  const router = useRouter();
  const details = useRef<HTMLDetailsElement>(null);
  const summary = useRef<HTMLElement>(null);
  const urgent = items.filter((item) => item.urgent);
  const recent = items.filter((item) => !item.urgent);

  useEffect(() => {
    function closeOnOutsideClick(event: PointerEvent) {
      const popup = details.current;
      if (
        popup?.open &&
        event.target instanceof Node &&
        !popup.contains(event.target)
      ) {
        popup.open = false;
      }
    }
    document.addEventListener("pointerdown", closeOnOutsideClick);
    return () =>
      document.removeEventListener("pointerdown", closeOnOutsideClick);
  }, []);

  function close() {
    if (details.current) details.current.open = false;
  }

  return (
    <details
      ref={details}
      className="notifications"
      onToggle={(event) => {
        if (event.currentTarget.open) router.refresh();
      }}
      onBlur={(event) => {
        if (
          event.relatedTarget &&
          !event.currentTarget.contains(event.relatedTarget)
        ) {
          close();
        }
      }}
      onKeyDown={(event) => {
        if (event.key === "Escape" && details.current?.open) {
          close();
          summary.current?.focus();
        }
      }}
    >
      <summary
        ref={summary}
        className="button button-outline notification-toggle"
        aria-label="Notifications"
        aria-description={
          urgent.length ? "You have items that need attention" : undefined
        }
        title="Notifications"
      >
        <Bell size={18} aria-hidden="true" />
        {urgent.length > 0 && (
          <span className="notification-dot" aria-hidden="true" />
        )}
      </summary>
      <section className="notification-panel" aria-label="Notifications">
        <h2>Notifications</h2>
        {urgent.length > 0 && (
          <>
            <h3>Needs attention</h3>
            <ActivityList items={urgent} close={close} />
          </>
        )}
        {recent.length > 0 && (
          <>
            <h3>Recent activity</h3>
            <ActivityList items={recent} close={close} />
          </>
        )}
        {!items.length && <p>You’re all caught up.</p>}
      </section>
    </details>
  );
}
