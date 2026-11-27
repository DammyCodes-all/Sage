"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

import { cn } from "@/lib/cn";

type NavLinkProps = {
  href: string;
  children: ReactNode;
  className?: string;
};

export function NavLink({ href, children, className }: NavLinkProps) {
  const pathname = usePathname();
  const active = pathname === href || pathname.startsWith(`${href}/`);

  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      className={cn(
        "inline-flex h-10 shrink-0 items-center rounded-control px-2.5 text-sm font-medium whitespace-nowrap transition-colors duration-150 ease-out-quart",
        active
          ? "bg-surface text-foreground shadow-xs"
          : "text-muted hover:bg-surface-muted hover:text-foreground",
        className,
      )}
    >
      {children}
    </Link>
  );
}
