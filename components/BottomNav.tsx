"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { HomeIcon, CalendarIcon, InsightsIcon, SettingsIcon } from "./icons";

const TABS = [
  { href: "/", label: "Home", Icon: HomeIcon },
  { href: "/calendar", label: "Calendar", Icon: CalendarIcon },
  { href: "/insights", label: "Insights", Icon: InsightsIcon },
  { href: "/settings", label: "Settings", Icon: SettingsIcon },
];

export default function BottomNav() {
  const pathname = usePathname();
  const hidden =
    pathname.startsWith("/login") || pathname.startsWith("/onboarding");

  if (hidden) return null;

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-30">
      <div className="mx-auto max-w-md bg-surface border-t border-line px-6 pt-2 pb-[calc(0.6rem+env(safe-area-inset-bottom))] flex justify-between">
        {TABS.map(({ href, label, Icon }) => {
          const active = href === "/" ? pathname === "/" : pathname.startsWith(href);
          return (
            <Link
              key={href}
              href={href}
              className="tap flex flex-col items-center gap-1 px-3 py-1"
            >
              <Icon active={active} />
              <span
                className={`text-[11px] ${
                  active ? "text-primary font-medium" : "text-ink-soft"
                }`}
              >
                {label}
              </span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
