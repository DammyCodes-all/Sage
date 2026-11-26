import Link from "next/link";

import { cn } from "@/lib/cn";

export function Logo({ className }: { className?: string }) {
  return (
    <Link
      href="/"
      className={cn(
        "inline-flex items-center rounded-md text-[17px] font-semibold tracking-[-0.02em]",
        className,
      )}
    >
      Sage
    </Link>
  );
}
