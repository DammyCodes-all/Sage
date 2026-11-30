import { createHighlighter, type Highlighter } from "shiki";
import pierreDark from "@pierre/theme/pierre-dark";

import {
  cleanLanguageName,
  guessOtherLanguage,
  resolveOtherLanguage,
} from "./languages";

// Version drift between shiki and the theme package trips the theme
// input type. The cast is compile-time only; the object still reaches
// shiki unchanged at runtime.
const pierreTheme = pierreDark as unknown as string;

/**
 * Server-only syntax highlighting with the Pierre Dark theme.
 *
 * The highlighter runs in Node (async) so highlighted HTML can be computed
 * in server components / routes and passed down as a string. `CodeBlock`
 * itself stays synchronous and renders the HTML, which keeps it usable
 * inside client components like the quiz runner without shipping a
 * highlighter to the browser.
 */

const CORE_LANGS = ["python", "javascript", "typescript", "text"];

let highlighterPromise: Promise<Highlighter> | null = null;

function getHighlighter(): Promise<Highlighter> {
  if (!highlighterPromise) {
    highlighterPromise = createHighlighter({
      themes: [pierreTheme],
      langs: CORE_LANGS,
    });
  }
  return highlighterPromise;
}

function languageCandidates(
  language: string,
  label?: string | null,
  code?: string,
): string[] {
  const primary = language.trim().toLowerCase();
  if (
    primary === "python" ||
    primary === "javascript" ||
    primary === "typescript"
  ) {
    return [primary];
  }

  const known = resolveOtherLanguage(label);
  if (known) return [known.shikiId];

  const cleaned = cleanLanguageName(label);
  if (cleaned) {
    const base = cleaned.toLowerCase();
    return [
      ...new Set([base, base.replace(/\s+/g, "-"), base.replace(/\s+/g, "")]),
    ];
  }

  // Older rows saved before the model reported a name: guess from the
  // code shape so Java still highlights as Java instead of plain text.
  if (code) {
    const guessed = guessOtherLanguage(code);
    if (guessed) return [guessed.shikiId];
  }

  return [];
}

/**
 * Preferred Shiki id for a stored language plus its display name. Unknown
 * names still return a candidate so Shiki can try its aliases.
 */
export function normalizeHighlightLanguage(
  language: string,
  label?: string | null,
  code?: string,
): string {
  return languageCandidates(language, label, code)[0] ?? "text";
}

async function ensureLanguage(
  highlighter: Highlighter,
  lang: string,
): Promise<void> {
  if (lang === "text") return;
  if ((highlighter.getLoadedLanguages() as string[]).includes(lang as string)) {
    return;
  }
  await highlighter.loadLanguage(lang as never);
}

async function resolveHighlightLanguage(
  highlighter: Highlighter,
  language: string,
  label?: string | null,
  code?: string,
): Promise<string> {
  for (const candidate of languageCandidates(language, label, code)) {
    try {
      await ensureLanguage(highlighter, candidate);
      return candidate;
    } catch {
      // Not in Shiki's bundle. Try another spelling.
    }
  }
  return "text";
}

/** Normalize whitespace for display only; the stored code is untouched. */
export function normalizeCodeForDisplay(code: string): string {
  return code.replace(/\t/g, "  ").replace(/\r\n/g, "\n").replace(/\n+$/, "");
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

/**
 * Highlight code to an HTML string with the Pierre Dark theme.
 * Falls back to escaped plain text when the highlighter fails.
 */
export async function highlightCodeToHtml(
  code: string,
  language: string,
  label?: string | null,
): Promise<string> {
  const display = normalizeCodeForDisplay(code);
  if (!display) return "";
  try {
    const highlighter = await getHighlighter();
    const lang = await resolveHighlightLanguage(
      highlighter,
      language,
      label,
      display,
    );
    return highlighter.codeToHtml(display, {
      lang: lang as never,
      theme: "pierre-dark",
    } as never);
  } catch {
    return `<pre class="shiki pierre-dark" style="background-color:transparent;color:#fafafa" tabindex="0"><code>${escapeHtml(display)}</code></pre>`;
  }
}

export type CodeToken = {
  text: string;
  color?: string;
  bold?: boolean;
  italic?: boolean;
};

/**
 * Highlight code to per-line tokens with the Pierre Dark theme.
 * Returns null when the highlighter fails so callers can render
 * plain text. Tokens are plain data, safe to pass to client components.
 */
export async function highlightCodeToTokens(
  code: string,
  language: string,
  label?: string | null,
): Promise<CodeToken[][] | null> {
  const display = normalizeCodeForDisplay(code);
  if (!display) return null;
  try {
    const highlighter = await getHighlighter();
    const lang = await resolveHighlightLanguage(
      highlighter,
      language,
      label,
      display,
    );
    if (lang === "text") return null;
    const raw: unknown = await highlighter.codeToTokens(display, {
      lang: lang as never,
      theme: "pierre-dark",
    } as never);
    const lines: { content: string; color?: string; fontStyle?: number }[][] =
      Array.isArray(raw) ? raw : (raw as { tokens: [] }).tokens;
    return lines.map((line) =>
      line.map((token) => {
        const out: CodeToken = { text: token.content };
        if (token.color) out.color = token.color;
        const style = token.fontStyle ?? 0;
        if (style & 2) out.bold = true;
        if (style & 1) out.italic = true;
        return out;
      }),
    );
  } catch {
    return null;
  }
}
