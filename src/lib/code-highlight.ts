import { createHighlighter, type Highlighter } from "shiki";
import pierreDark from "@pierre/theme/pierre-dark";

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

type HighlightLang = "python" | "javascript" | "typescript" | "text";

const LANGS: HighlightLang[] = ["python", "javascript", "typescript", "text"];

let highlighterPromise: Promise<Highlighter> | null = null;

function getHighlighter(): Promise<Highlighter> {
  if (!highlighterPromise) {
    highlighterPromise = createHighlighter({
      themes: [pierreTheme],
      langs: LANGS,
    });
  }
  return highlighterPromise;
}

export function normalizeHighlightLanguage(language: string): HighlightLang {
  const lang = language.trim().toLowerCase();
  if (lang === "python") return "python";
  if (lang === "javascript" || lang === "js") return "javascript";
  if (lang === "typescript" || lang === "ts") return "typescript";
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
): Promise<string> {
  const display = normalizeCodeForDisplay(code);
  if (!display) return "";
  const lang = normalizeHighlightLanguage(language);
  try {
    const highlighter = await getHighlighter();
    return highlighter.codeToHtml(display, {
      lang,
      theme: "pierre-dark",
    });
  } catch {
    return `<pre class="shiki pierre-dark" style="background-color:transparent;color:#fafafa" tabindex="0"><code>${escapeHtml(display)}</code></pre>`;
  }
}
