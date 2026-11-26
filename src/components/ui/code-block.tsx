import type { ReactNode } from "react";

import { cn } from "@/lib/cn";
import { normalizeCodeForDisplay } from "@/lib/code-highlight";
import { CopyButton } from "@/components/copy-button";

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
  other: "Other",
};

function languageLabel(language?: string): string | null {
  if (!language) return null;
  const key = language.trim().toLowerCase();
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
  const showHeader = Boolean(language || filename);
  const label = languageLabel(language);

  return (
    <div
      className={cn(
        "overflow-hidden rounded-xl border border-white/10 bg-[#0a0a0a] text-[#fafafa]",
        "shadow-[0_24px_48px_-24px_rgb(0_0_0/0.55),0_4px_12px_-4px_rgb(0_0_0/0.4)] ring-1 ring-white/5",
        className,
      )}
    >
      <div className="flex items-center gap-3 border-b border-white/10 bg-white/[0.03] px-4 py-2.5">
        <span aria-hidden className="flex shrink-0 items-center gap-1.5">
          <span className="size-3 rounded-full bg-[#ff5f57]" />
          <span className="size-3 rounded-full bg-[#febc2e]" />
          <span className="size-3 rounded-full bg-[#28c840]" />
        </span>
        {showHeader ? (
          <div className="flex min-w-0 flex-1 items-center gap-2 font-mono text-[11px] tracking-[0.04em] text-[#a3a3a3] uppercase">
            {label ? (
              <span className="flex shrink-0 items-center gap-1.5">
                <span aria-hidden className="size-1.5 rounded-full bg-[#009fff]" />
                {label}
              </span>
            ) : null}
            {filename ? (
              <span className="truncate normal-case">{filename}</span>
            ) : null}
          </div>
        ) : (
          <span className="flex-1" />
        )}
        <div className="flex shrink-0 items-center gap-2">
          {headerAction}
          <CopyButton
            value={code}
            variant="code"
            label="Copy"
            copiedLabel="Copied"
          />
        </div>
      </div>

      {html ? (
        <div
          className={cn(
            "pierre-code overflow-x-auto px-4 py-3.5 font-mono text-code-size",
            lineNumbers && "with-line-numbers",
          )}
          dangerouslySetInnerHTML={{ __html: html }}
        />
      ) : (
        <pre className="overflow-x-auto p-4 font-mono text-code-size text-[#fafafa]">
          <code>
            {lineNumbers ? (
              <span className="grid">
                {lines.map((line, index) => (
                  <span
                    key={index}
                    className="grid grid-cols-[2rem_1fr] gap-3 whitespace-pre"
                  >
                    <span
                      aria-hidden
                      className="text-right text-[#737373] select-none"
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
