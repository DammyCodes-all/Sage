"use client";

import * as RadioGroupPrimitive from "@radix-ui/react-radio-group";
import type { ComponentProps } from "react";

import { cn } from "@/lib/cn";

export type RadioCardOption = {
  id: string;
  label: string;
  description?: string;
};

type RadioCardGroupProps = {
  name: string;
  legend: string;
  description?: string;
  options: readonly RadioCardOption[];
  value: string;
  onChange: (value: string) => void;
  disabled?: boolean;
  className?: string;
} & Pick<
  ComponentProps<typeof RadioGroupPrimitive.Root>,
  "aria-describedby" | "aria-invalid"
>;

/**
 * Single-select as full-width rows. One option per row, label plus an
 * explanation, at least 56px tall, so ordinal answers scan fast on a phone.
 */
export function RadioCardGroup({
  name,
  legend,
  description,
  options,
  value,
  onChange,
  disabled = false,
  className,
  ...props
}: RadioCardGroupProps) {
  return (
    <div className={cn("min-w-0", className)}>
      <p className="text-base font-semibold" id={`${name}-legend`}>
        {legend}
      </p>
      {description ? (
        <p className="mt-1 text-sm text-muted">{description}</p>
      ) : null}
      <RadioGroupPrimitive.Root
        name={name}
        value={value}
        onValueChange={onChange}
        disabled={disabled}
        aria-labelledby={`${name}-legend`}
        orientation="vertical"
        className="mt-3 grid gap-2"
        {...props}
      >
        {options.map((option) => {
          const selected = value === option.id;

          return (
            <RadioGroupPrimitive.Item
              key={option.id}
              value={option.id}
              className={cn(
                "group flex min-h-14 w-full cursor-pointer items-center gap-3 rounded-lg border px-4 py-3 text-left",
                "transition-[border-color,background-color,box-shadow] duration-150 ease-out-quart",
                "focus-visible:ring-[3px] focus-visible:ring-accent/30 focus-visible:outline-none",
                selected
                  ? "border-accent bg-accent-soft"
                  : "border-border bg-surface hover:border-accent/40 hover:bg-surface-muted",
                disabled && "cursor-not-allowed opacity-60",
              )}
            >
              <span
                aria-hidden
                className={cn(
                  "grid size-5 shrink-0 place-items-center rounded-full border-2 transition-colors duration-150",
                  selected
                    ? "border-accent"
                    : "border-border group-hover:border-accent/50",
                )}
              >
                <span
                  className={cn(
                    "size-2.5 rounded-full bg-accent transition-transform duration-150 ease-out-quart",
                    selected ? "scale-100" : "scale-0",
                  )}
                />
              </span>
              <span className="min-w-0 flex-1">
                <span
                  className={cn(
                    "block text-sm leading-5",
                    selected
                      ? "font-semibold text-accent"
                      : "font-medium text-foreground",
                  )}
                >
                  {option.label}
                </span>
                {option.description ? (
                  <span className="mt-0.5 block text-xs leading-4 text-muted">
                    {option.description}
                  </span>
                ) : null}
              </span>
            </RadioGroupPrimitive.Item>
          );
        })}
      </RadioGroupPrimitive.Root>
    </div>
  );
}
