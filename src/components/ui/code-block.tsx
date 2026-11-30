import type { ReactNode } from "react";

import { cn } from "@/lib/cn";
import { normalizeCodeForDisplay } from "@/lib/code-highlight";
import { CopyIconButton } from "@/components/copy-button";

type CodeBlockProps = {
  code: string;
  /** Pre-highlighted HTML from `highlightCodeToHtml`. Rendered as-is. */
  html?: string;
  language?: string;
  filename?: string;
  lineNumbers?: boolean;
  headerAction?: ReactNode;
  className?: string;
};

const LANGUAGE_LABELS: Record<string, string> = {
  python: "Python",
  javascript: "JavaScript",
  typescript: "TypeScript",
  text: "Text",
};

function languageLabel(language?: string): string | null {
  if (!language) return null;
  const key = language.trim().toLowerCase();
  if (!key || key === "other") return null;
  if (LANGUAGE_LABELS[key]) return LANGUAGE_LABELS[key];
  if (key === "js") return "JavaScript";
  if (key === "ts") return "TypeScript";
  return language;
}

export function CodeBlock({
  code,
  html,
  language,
  filename,
  lineNumbers = false,
  headerAction,
  className,
}: CodeBlockProps) {
  const display = normalizeCodeForDisplay(code);
  const lines = display.split("\n");
  const label = languageLabel(language);

  return (
    <div
      className={cn(
        "overflow-hidden rounded-xl border border-white/10 bg-[#0a0a0a] text-[#fafafa]",
        "shadow-[0_24px_48px_-24px_rgb(0_0_0/0.55),0_4px_12px_-4px_rgb(0_0_0/0.4),inset_0_1px_0_0_rgb(255_255_255/0.06)] ring-1 ring-white/5",
        className,
      )}
    >
      <div className="flex items-center gap-2.5 border-b border-white/10 px-3 py-2">
        <div className="flex min-w-0 flex-1 items-center gap-2">
          {filename ? (
            <>
              <span className="truncate font-mono text-code-size text-[#e8e8e8]">
                {filename}
              </span>
              {label ? (
                <span className="shrink-0 font-mono text-[11px] tracking-[0.08em] text-[#737373] uppercase">
                  {label}
                </span>
              ) : null}
            </>
          ) : label ? (
            <span className="font-mono text-[11px] tracking-[0.08em] text-[#a3a3a3] uppercase">
              {label}
            </span>
          ) : null}
          {headerAction}
        </div>
        <CopyIconButton value={code} />
      </div>

      {html ? (
        <div
          role="region"
          aria-label={label ? `${label} code` : "Code"}
          tabIndex={0}
          className={cn(
            "pierre-code overflow-x-auto px-3 pt-2 pb-4 font-mono text-code-size outline-none",
            "focus-visible:ring-[3px] focus-visible:ring-white/25 focus-visible:ring-inset",
            lineNumbers && "with-line-numbers",
          )}
          dangerouslySetInnerHTML={{ __html: html }}
        />
      ) : (
        <pre
          tabIndex={0}
          className="overflow-x-auto px-3 pt-2 pb-4 font-mono text-code-size text-[#fafafa] outline-none focus-visible:ring-[3px] focus-visible:ring-white/25 focus-visible:ring-inset"
        >
          <code>
            {lineNumbers ? (
              <span className="grid">
                {lines.map((line, index) => (
                  <span
                    key={index}
                    className="grid grid-cols-[1.1rem_1fr] gap-1.5 whitespace-pre"
                  >
                    <span
                      aria-hidden
                      className="text-left text-[#737373] select-none"
                    >
                      {index + 1}
                    </span>
                    <span>{line || " "}</span>
                  </span>
                ))}
              </span>
            ) : (
              display
            )}
          </code>
        </pre>
      )}
    </div>
  );
}
