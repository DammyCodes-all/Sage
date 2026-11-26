import type { ComponentProps, ReactNode } from "react";

import { cn } from "@/lib/cn";

type FieldProps = ComponentProps<"div"> & {
  id: string;
  label: string;
  hint?: string;
  error?: string;
  optional?: boolean;
  children: ReactNode;
};

export function Field({
  id,
  label,
  hint,
  error,
  optional = false,
  className,
  children,
  ...props
}: FieldProps) {
  return (
    <div className={cn("min-w-0", className)} {...props}>
      <div className="mb-1.5 flex items-baseline justify-between gap-3">
        <label htmlFor={id} className="text-sm font-medium">
          {label}
        </label>
        {optional ? <span className="text-xs text-muted">Optional</span> : null}
      </div>
      {children}
      {error ? (
        <p id={`${id}-error`} className="mt-1.5 text-xs leading-5 text-danger">
          {error}
        </p>
      ) : hint ? (
        <p id={`${id}-hint`} className="mt-1.5 text-xs leading-5 text-muted">
          {hint}
        </p>
      ) : null}
    </div>
  );
}

export function fieldDescribedBy(
  id: string,
  { hint, error }: { hint?: string; error?: string },
) {
  if (error) return `${id}-error`;
  if (hint) return `${id}-hint`;
  return undefined;
}
