import type { ComponentProps } from "react";

import { cn } from "@/lib/cn";

type SectionProps = ComponentProps<"section"> & {
  tone?: "default" | "surface" | "accent";
  spacing?: "normal" | "compact";
};

export function Section({
  tone = "default",
  spacing = "normal",
  className,
  ...props
}: SectionProps) {
  return (
    <section
      className={cn(
        spacing === "normal" ? "py-12 sm:py-16" : "py-8 sm:py-10",
        tone === "surface" && "border-y border-border bg-surface",
        tone === "accent" && "border-y border-accent/20 bg-accent-soft",
        className,
      )}
      {...props}
    />
  );
}
