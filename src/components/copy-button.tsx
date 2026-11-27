"use client";

import { useState } from "react";

import { Copy01Icon, Tick02Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";

import { cn } from "@/lib/cn";
import { Button } from "@/components/ui/button";

type CopyButtonProps = {
  value: string;
  label?: string;
  copiedLabel?: string;
  variant?: "secondary" | "ghost";
  className?: string;
};

export function CopyButton({
  value,
  label = "Copy",
  copiedLabel = "Copied",
  variant = "secondary",
  className,
}: CopyButtonProps) {
  const [copied, setCopied] = useState(false);

  async function copy() {
    try {
      await navigator.clipboard.writeText(value);
    } catch {
      // Older mobile browsers can refuse the async clipboard; fall back to a
      // temporary selection so the user can copy manually.
      const field = document.createElement("textarea");
      field.value = value;
      field.setAttribute("readonly", "");
      field.style.position = "fixed";
      field.style.opacity = "0";
      document.body.appendChild(field);
      field.select();
      document.execCommand("copy");
      document.body.removeChild(field);
    }

    setCopied(true);
    window.setTimeout(() => setCopied(false), 2000);
  }

  return (
    <Button
      type="button"
      variant={variant}
      onClick={copy}
      className={cn("shrink-0", className)}
    >
      {copied ? copiedLabel : label}
    </Button>
  );
}

export function CopyIconButton({
  value,
  label = "Copy code",
  copiedLabel = "Copied",
  className,
}: Pick<CopyButtonProps, "value" | "label" | "copiedLabel" | "className">) {
  const [copied, setCopied] = useState(false);

  async function copy() {
    try {
      await navigator.clipboard.writeText(value);
    } catch {
      // Older mobile browsers can refuse the async clipboard; fall back to a
      // temporary selection so the user can copy manually.
      const field = document.createElement("textarea");
      field.value = value;
      field.setAttribute("readonly", "");
      field.style.position = "fixed";
      field.style.opacity = "0";
      document.body.appendChild(field);
      field.select();
      document.execCommand("copy");
      document.body.removeChild(field);
    }

    setCopied(true);
    window.setTimeout(() => setCopied(false), 2000);
  }

  return (
    <>
      <button
        type="button"
        onClick={copy}
        title={label}
        aria-label={label}
        className={cn(
          "grid size-10 shrink-0 cursor-pointer place-items-center rounded-md transition-colors duration-150 ease-out-quart",
          "focus-visible:ring-[3px] focus-visible:ring-white/25 focus-visible:outline-none",
          copied
            ? "text-[#5ecc71]"
            : "text-[#a3a3a3] hover:bg-white/10 hover:text-white",
          className,
        )}
      >
        <HugeiconsIcon
          icon={copied ? Tick02Icon : Copy01Icon}
          aria-hidden
          className="size-4"
          strokeWidth={copied ? 2.5 : 2}
        />
      </button>
      <span role="status" className="sr-only">
        {copied ? copiedLabel : ""}
      </span>
    </>
  );
}
