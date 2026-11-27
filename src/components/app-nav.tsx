"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

import {
  BookOpen01Icon,
  ChartLineData01Icon,
  RepeatIcon,
  ScanSearchIcon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";

import { cn } from "@/lib/cn";

const NAV_LINKS = [
  { key: "practice", href: "/practice", label: "Practice", icon: BookOpen01Icon },
  { key: "check", href: "/paste", label: "Check", icon: ScanSearchIcon },
  { key: "drill", href: "/drill", label: "Drill", icon: RepeatIcon },
  { key: "progress", href: "/progress", label: "Progress", icon: ChartLineData01Icon },
] as const;

export type NavSection = (typeof NAV_LINKS)[number]["key"];

const NavSectionContext = createContext<{
  section: NavSection | null;
  setSection: (section: NavSection | null) => void;
}>({ section: null, setSection: () => {} });

export function NavSectionProvider({ children }: { children: ReactNode }) {
  const [section, setSection] = useState<NavSection | null>(null);
  const value = useMemo(() => ({ section, setSection }), [section]);
  return (
    <NavSectionContext.Provider value={value}>
      {children}
    </NavSectionContext.Provider>
  );
}

/**
 * Render on a page whose sidebar home differs from its URL, e.g. a quiz
 * from pasted code lives at `/quiz/...` but belongs to Check.
 */
export function SetNavSection({ section }: { section: NavSection }) {
  const { setSection } = useContext(NavSectionContext);
  useEffect(() => {
    setSection(section);
    return () => setSection(null);
  }, [section, setSection]);
  return null;
}

function useIsActive(key: NavSection, href: string): boolean {
  const pathname = usePathname();
  const { section } = useContext(NavSectionContext);
  if (section) return section === key;
  return pathname === href || pathname.startsWith(`${href}/`);
}

/**
 * Desktop app sidebar. Top-anchored under the header with a full-height
 * divider; icons share the header wordmark's left edge at every width.
 * The active route is the only item with an accent-soft fill.
 */
export function SidebarNav() {
  return (
    <aside className="sticky top-14 hidden h-[calc(100dvh-3.5rem)] w-44 shrink-0 self-start md:flex lg:w-48 lg:ml-[max(0.5rem,calc((100vw-72rem)/2+0.5rem))]">
      <nav
        aria-label="Main"
        className="flex max-h-full w-full flex-col gap-1 overflow-y-auto py-4 pr-2 pl-3"
      >
        {NAV_LINKS.map((link) => (
          <SidebarLink key={link.href} link={link} />
        ))}
      </nav>
    </aside>
  );
}

function SidebarLink({
  link,
}: {
  link: (typeof NAV_LINKS)[number];
}) {
  const active = useIsActive(link.key, link.href);
  return (
    <Link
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
}

/**
 * Mobile app tab bar. Fixed to the bottom with large touch targets and a
 * top indicator on the active tab.
 */
export function MobileTabBar() {
  return (
    <nav
      aria-label="Main"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-background/95 backdrop-blur-md md:hidden"
    >
      <div className="grid grid-cols-4 px-2 pt-1 pb-[calc(0.5rem+env(safe-area-inset-bottom))]">
        {NAV_LINKS.map((link) => (
          <TabLink key={link.href} link={link} />
        ))}
      </div>
    </nav>
  );
}

function TabLink({
  link,
}: {
  link: (typeof NAV_LINKS)[number];
}) {
  const active = useIsActive(link.key, link.href);
  return (
    <Link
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
}
