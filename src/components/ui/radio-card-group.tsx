"use client";

import { Check } from "lucide-react";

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
  columns?: 2 | 3 | 4;
  disabled?: boolean;
  className?: string;
};

const COLUMN_CLASSES = {
  2: "grid-cols-1 sm:grid-cols-2",
  3: "grid-cols-2 sm:grid-cols-3",
  4: "grid-cols-2 sm:grid-cols-4",
} as const;

export function RadioCardGroup({
  name,
  legend,
  description,
  options,
  value,
  onChange,
  columns = 4,
  disabled = false,
  className,
}: RadioCardGroupProps) {
  return (
    <fieldset className={cn("min-w-0", className)} disabled={disabled}>
      <legend className="text-base font-semibold">{legend}</legend>
      {description ? (
        <p className="mt-1 text-sm text-muted">{description}</p>
      ) : null}
      <div className={cn("mt-3 grid gap-2", COLUMN_CLASSES[columns])}>
        {options.map((option) => {
          const selected = value === option.id;

          return (
            <label
              key={option.id}
              className={cn(
                "relative flex cursor-pointer flex-col items-center justify-center rounded-lg border px-3 py-3 text-center transition-colors duration-150 ease-out-quart",
                "focus-within:ring-[3px] focus-within:ring-accent/25",
                selected
                  ? "border-accent bg-accent-soft font-medium text-accent"
                  : "border-border bg-surface text-foreground hover:border-accent/35 hover:bg-surface-muted",
                disabled && "cursor-not-allowed opacity-60",
              )}
            >
              <input
                type="radio"
                name={name}
                value={option.id}
                checked={selected}
                onChange={() => onChange(option.id)}
                className="sr-only"
              />
              {selected ? (
                <Check
                  aria-hidden
                  className="absolute top-2 right-2 size-3.5"
                />
              ) : null}
              <span className="text-sm leading-5">{option.label}</span>
              {option.description ? (
                <span className="mt-0.5 text-[11px] leading-4 text-muted">
                  {option.description}
                </span>
              ) : null}
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}
