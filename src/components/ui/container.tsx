import type { ComponentProps } from "react";

import { cn } from "@/lib/cn";

type ContainerProps = ComponentProps<"div"> & {
  size?: "page" | "measure" | "form";
};

const SIZES = {
  page: "max-w-page",
  measure: "max-w-measure",
  form: "max-w-form",
} as const;

export function Container({
  size = "page",
  className,
  ...props
}: ContainerProps) {
  return (
    <div
      className={cn(
        "mx-auto w-full px-4 sm:px-6 lg:px-8",
        SIZES[size],
        className,
      )}
      {...props}
    />
  );
}
