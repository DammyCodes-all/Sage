import { ChevronDown } from "lucide-react";
import type { ComponentProps } from "react";

import { cn } from "@/lib/cn";

export function Select({ className, ...props }: ComponentProps<"select">) {
  return (
    <div className="relative">
      <select
        className={cn(
          "h-10 w-full appearance-none rounded-control border border-border bg-surface pr-10 pl-3 text-sm text-foreground",
          "transition-[border-color,box-shadow,background-color] duration-150 ease-out-quart",
          "hover:border-accent/35",
          "focus-visible:border-accent focus-visible:ring-[3px] focus-visible:ring-accent/25 focus-visible:outline-none",
          "aria-invalid:border-danger aria-invalid:focus-visible:ring-danger/20",
          "disabled:cursor-not-allowed disabled:bg-surface-muted disabled:opacity-70",
          className,
        )}
        {...props}
      />
      <ChevronDown
        aria-hidden
        className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-muted"
      />
    </div>
  );
}
