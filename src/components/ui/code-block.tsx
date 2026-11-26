import type { ReactNode } from "react";

import { cn } from "@/lib/cn";
import { CopyButton } from "@/components/copy-button";

type CodeBlockProps = {
  code: string;
  language?: string;
  filename?: string;
  lineNumbers?: boolean;
  headerAction?: ReactNode;
  className?: string;
};

export function CodeBlock({
  code,
  language,
  filename,
  lineNumbers = false,
  headerAction,
  className,
}: CodeBlockProps) {
  const lines = code.split("\n");
  const showHeader = Boolean(language || filename);

  return (
    <div
      className={cn(
        "overflow-hidden rounded-xl border border-border/70 bg-code text-code-foreground",
        className,
      )}
    >
      {showHeader ? (
        <div className="flex items-center justify-between gap-3 border-b border-white/10 px-4 py-2">
          <div className="flex min-w-0 items-center gap-2 font-mono text-[11px] tracking-[0.04em] text-code-muted uppercase">
            {language ? (
              <span className="flex items-center gap-1.5">
                <span aria-hidden className="size-1.5 rounded-full bg-accent" />
                {language}
              </span>
            ) : null}
            {filename ? (
              <span className="truncate text-code-muted/70">{filename}</span>
            ) : null}
          </div>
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
      ) : null}

      <pre className="overflow-x-auto p-4 font-mono text-code-size text-code-foreground">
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
                    className="text-right text-code-muted/60 select-none"
                  >
                    {index + 1}
                  </span>
                  <span>{line || " "}</span>
                </span>
              ))}
            </span>
          ) : (
            code
          )}
        </code>
      </pre>
    </div>
  );
}
