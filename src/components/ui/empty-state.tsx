import { HugeiconsIcon, type IconSvgElement } from "@hugeicons/react";
import type { ReactNode } from "react";

import { cn } from "@/lib/cn";

type EmptyStateProps = {
  icon?: IconSvgElement;
  title: string;
  description?: ReactNode;
  action?: ReactNode;
  className?: string;
};

export function EmptyState({
  icon,
  title,
  description,
  action,
  className,
}: EmptyStateProps) {
  return (
    <div
      className={cn(
        "rounded-xl border border-dashed border-border bg-surface/60 px-6 py-10 text-center",
        className,
      )}
    >
      {icon ? (
        <span className="mx-auto grid size-10 place-items-center rounded-lg bg-surface-muted text-muted">
          <HugeiconsIcon icon={icon} aria-hidden className="size-5" />
        </span>
      ) : null}
      <p className="mt-3 text-title">{title}</p>
      {description ? (
        <div className="mx-auto mt-2 max-w-measure text-small leading-6 text-muted">
          {description}
        </div>
      ) : null}
      {action ? <div className="mt-5">{action}</div> : null}
    </div>
  );
}
