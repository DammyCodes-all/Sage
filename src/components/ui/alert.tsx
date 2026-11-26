import {
  CircleAlert,
  CircleCheck,
  Info,
  TriangleAlert,
  type LucideIcon,
} from "lucide-react";
import type { ComponentProps, ReactNode } from "react";

import { cn } from "@/lib/cn";

type AlertTone = "info" | "success" | "warning" | "danger";

const TONES: Record<
  AlertTone,
  { icon: LucideIcon; box: string; title: string; body: string }
> = {
  info: {
    icon: Info,
    box: "border-border bg-surface-muted",
    title: "text-foreground",
    body: "text-muted",
  },
  success: {
    icon: CircleCheck,
    box: "border-accent/25 bg-accent-soft",
    title: "text-accent",
    body: "text-accent",
  },
  warning: {
    icon: TriangleAlert,
    box: "border-warning/30 bg-warning-soft",
    title: "text-warning",
    body: "text-warning",
  },
  danger: {
    icon: CircleAlert,
    box: "border-danger/30 bg-danger-soft",
    title: "text-danger",
    body: "text-danger",
  },
};

type AlertProps = ComponentProps<"div"> & {
  tone?: AlertTone;
  title?: ReactNode;
};

export function Alert({
  className,
  tone = "info",
  title,
  children,
  ...props
}: AlertProps) {
  const config = TONES[tone];
  const Icon = config.icon;

  return (
    <div
      role={tone === "danger" ? "alert" : "status"}
      className={cn("flex gap-3 rounded-lg border p-4", config.box, className)}
      {...props}
    >
      <Icon
        aria-hidden
        className={cn("mt-0.5 size-4 shrink-0", config.title)}
      />
      <div className="min-w-0 text-small leading-6">
        {title ? (
          <p className={cn("font-semibold", config.title)}>{title}</p>
        ) : null}
        {children ? (
          <div className={cn(title ? "mt-1" : "", config.body)}>{children}</div>
        ) : null}
      </div>
    </div>
  );
}
