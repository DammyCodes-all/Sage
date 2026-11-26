import {
  AlertCircleIcon,
  CheckmarkCircle02Icon,
  InformationCircleIcon,
  TriangleAlertIcon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon, type IconSvgElement } from "@hugeicons/react";
import type { ComponentProps, ReactNode } from "react";

import { cn } from "@/lib/cn";

type AlertTone = "info" | "success" | "warning" | "danger";

const TONES: Record<
  AlertTone,
  { icon: IconSvgElement; box: string; title: string; body: string }
> = {
  info: {
    icon: InformationCircleIcon,
    box: "border-border bg-surface-muted",
    title: "text-foreground",
    body: "text-muted",
  },
  success: {
    icon: CheckmarkCircle02Icon,
    box: "border-accent/25 bg-accent-soft",
    title: "text-accent",
    body: "text-accent",
  },
  warning: {
    icon: TriangleAlertIcon,
    box: "border-warning/30 bg-warning-soft",
    title: "text-warning",
    body: "text-warning",
  },
  danger: {
    icon: AlertCircleIcon,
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

  return (
    <div
      role={tone === "danger" ? "alert" : "status"}
      className={cn("flex gap-3 rounded-lg border p-4", config.box, className)}
      {...props}
    >
      <HugeiconsIcon
        icon={config.icon}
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
