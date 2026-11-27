import type { ComponentProps } from "react";
import ReactMarkdown from "react-markdown";

import { cn } from "@/lib/cn";

/**
 * Lightweight markdown for model- and bank-authored content (question
 * prompts, explanations). Raw HTML is never parsed, so author markup cannot
 * inject scripts or break layout; only core markdown (bold, italic, inline
 * code, links, lists) renders.
 *
 * Options deliberately stay plain text: output/bug options are literal
 * program outputs matched exactly by the runner, so any markup there would
 * corrupt verification. They already render in monospace.
 */
export function Markdown({
  text,
  className,
  ...props
}: { text: string } & ComponentProps<"div">) {
  return (
    <div className={cn("markdown", className)} {...props}>
      <ReactMarkdown>{text}</ReactMarkdown>
    </div>
  );
}
