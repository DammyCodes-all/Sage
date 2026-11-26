"use client";

import { cn } from "@/lib/cn";

const LEVELS = [
  { value: 1, label: "Guessing" },
  { value: 2, label: "Unsure" },
  { value: 3, label: "Fairly sure" },
  { value: 4, label: "Very sure" },
] as const;

type ConfidenceScaleProps = {
  name?: string;
  legend?: string;
  value: number | null;
  onChange: (value: number) => void;
  disabled?: boolean;
  className?: string;
};

export function ConfidenceScale({
  name = "certainty",
  legend = "How sure are you?",
  value,
  onChange,
  disabled = false,
  className,
}: ConfidenceScaleProps) {
  return (
    <fieldset className={cn("min-w-0", className)} disabled={disabled}>
      <legend className="text-sm font-medium">{legend}</legend>
      <div className="mt-2 grid grid-cols-4 overflow-hidden rounded-lg border border-border">
        {LEVELS.map((level, index) => {
          const selected = value === level.value;

          return (
            <label
              key={level.value}
              className={cn(
                "relative flex cursor-pointer flex-col items-center justify-center gap-0.5 px-1 py-2.5 text-center transition-colors duration-150 ease-out-quart",
                index > 0 && "border-l border-border",
                selected
                  ? "bg-accent text-accent-contrast"
                  : "bg-surface text-muted hover:bg-surface-muted hover:text-foreground",
                "focus-within:ring-2 focus-within:ring-accent focus-within:ring-inset",
                disabled && "cursor-not-allowed opacity-60",
              )}
            >
              <input
                type="radio"
                name={name}
                value={level.value}
                checked={selected}
                onChange={() => onChange(level.value)}
                className="sr-only"
              />
              <span className="font-mono text-base leading-none font-semibold">
                {level.value}
              </span>
              <span className="text-[10px] leading-tight">{level.label}</span>
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}
