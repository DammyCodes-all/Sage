import type { ComponentProps } from "react";

import { cn } from "@/lib/cn";

const fieldStyles = [
  "h-10 w-full rounded-control border border-border bg-surface px-3 text-sm text-foreground",
  "transition-[border-color,box-shadow,background-color] duration-150 ease-out-quart",
  "placeholder:text-muted",
  "hover:border-accent/35",
  "focus-visible:border-accent focus-visible:ring-[3px] focus-visible:ring-accent/25 focus-visible:outline-none",
  "aria-invalid:border-danger aria-invalid:focus-visible:ring-danger/20",
  "disabled:cursor-not-allowed disabled:bg-surface-muted disabled:opacity-70",
].join(" ");

export function Input({ className, ...props }: ComponentProps<"input">) {
  return <input className={cn(fieldStyles, className)} {...props} />;
}
