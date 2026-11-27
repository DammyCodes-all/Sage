"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import {
  BookOpen01Icon,
  ChartLineData01Icon,
  RepeatIcon,
  ScanSearchIcon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";

import { cn } from "@/lib/cn";

const NAV_LINKS = [
  { href: "/practice", label: "Practice", icon: BookOpen01Icon },
  { href: "/paste", label: "Check", icon: ScanSearchIcon },
  { href: "/drill", label: "Drill", icon: RepeatIcon },
  { href: "/progress", label: "Progress", icon: ChartLineData01Icon },
] as const;

function isActive(pathname: string, href: string) {
  return pathname === href || pathname.startsWith(`${href}/`);
}

/**
 * Desktop app sidebar. Vertical icon + label list; the active route is the
 * only item with an accent-soft fill.
 */
export function SidebarNav() {
  const pathname = usePathname();

  return (
    <aside className="sticky top-14 hidden max-h-[calc(100dvh-3.5rem)] w-56 shrink-0 self-start overflow-y-auto border-r border-border px-3 py-4 md:block lg:w-60">
      <nav aria-label="Main" className="flex flex-col gap-1">
        {NAV_LINKS.map((link) => {
          const active = isActive(pathname, link.href);
          return (
            <Link
              key={link.href}
              href={link.href}
              aria-current={active ? "page" : undefined}
              className={cn(
                "flex h-10 items-center gap-3 rounded-control px-3 text-sm font-medium transition-colors duration-150 ease-out-quart",
                active
                  ? "bg-accent-soft text-accent"
                  : "text-muted hover:bg-surface-muted hover:text-foreground",
              )}
            >
              <HugeiconsIcon
                icon={link.icon}
                aria-hidden
                className="size-5 shrink-0"
              />
              {link.label}
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}

/**
 * Mobile app tab bar. Fixed to the bottom with large touch targets and a
 * top indicator on the active tab.
 */
export function MobileTabBar() {
  const pathname = usePathname();

  return (
    <nav
      aria-label="Main"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-background/95 backdrop-blur-md md:hidden"
    >
      <div className="grid grid-cols-4 px-2 pt-1 pb-[calc(0.5rem+env(safe-area-inset-bottom))]">
        {NAV_LINKS.map((link) => {
          const active = isActive(pathname, link.href);
          return (
            <Link
              key={link.href}
              href={link.href}
              aria-current={active ? "page" : undefined}
              className={cn(
                "relative flex min-h-14 flex-col items-center justify-center gap-1 rounded-md px-2 py-2 text-[11px] font-medium transition-colors duration-150",
                active ? "text-accent" : "text-muted",
              )}
            >
              {active ? (
                <span
                  aria-hidden
                  className="absolute top-0 h-0.5 w-8 rounded-full bg-accent"
                />
              ) : null}
              <HugeiconsIcon
                icon={link.icon}
                aria-hidden
                className="size-5"
              />
              {link.label}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
