import type { ComponentProps, ReactNode } from "react";

import { cn } from "@/lib/cn";

type PageHeaderProps = ComponentProps<"header"> & {
  title: string;
  description?: ReactNode;
  actions?: ReactNode;
  meta?: ReactNode;
};

export function PageHeader({
  title,
  description,
  actions,
  meta,
  className,
  ...props
}: PageHeaderProps) {
  return (
    <header className={cn("min-w-0", className)} {...props}>
      <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div className="max-w-measure">
          <h1 className="text-headline">{title}</h1>
          {description ? (
            <p className="mt-3 max-w-[62ch] text-body text-muted">
              {description}
            </p>
          ) : null}
        </div>
        {actions ? (
          <div className="flex shrink-0 flex-wrap items-center gap-3">
            {actions}
          </div>
        ) : null}
      </div>
      {meta ? <div className="mt-5">{meta}</div> : null}
    </header>
  );
}
