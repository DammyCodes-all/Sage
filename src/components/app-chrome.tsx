"use client";

import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

import { MobileTabBar, NavSectionProvider, SidebarNav } from "@/components/app-nav";

/**
 * App shell around page content. The sidebar + bottom tab bar render for
 * signed-in learners everywhere except the landing page, which is
 * marketing, not app.
 */
export function AppChrome({
  authed,
  children,
}: {
  authed: boolean;
  children: ReactNode;
}) {
  const pathname = usePathname();
  const showNav = authed && pathname !== "/";

  return (
    <NavSectionProvider>
      <div className="flex flex-1 lg:gap-12">
        {showNav ? <SidebarNav /> : null}
        <main id="main-content" className="min-w-0 flex-1">
          {children}
        </main>
      </div>
      {/* Spacer so the fixed mobile tab bar never covers page content. */}
      {showNav ? (
        <div
          aria-hidden
          className="h-[calc(68px+env(safe-area-inset-bottom))] md:hidden"
        />
      ) : null}
      {showNav ? <MobileTabBar /> : null}
    </NavSectionProvider>
  );
}
