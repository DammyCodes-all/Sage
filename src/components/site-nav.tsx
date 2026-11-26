"use client";

import { cn } from "@/lib/cn";
import { NavLink } from "@/components/ui/nav-link";

const NAV_LINKS = [
  { href: "/practice", label: "Practice" },
  { href: "/paste", label: "Check" },
  { href: "/drill", label: "Drill" },
  { href: "/progress", label: "Progress" },
] as const;

export function SiteNav({ className }: { className?: string }) {
  return (
    <nav aria-label="Main" className={cn("flex items-center gap-1", className)}>
      {NAV_LINKS.map((link) => (
        <NavLink key={link.href} href={link.href}>
          {link.label}
        </NavLink>
      ))}
    </nav>
  );
}
