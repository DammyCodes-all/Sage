/**
 * Languages, runners and the other small enums shared by the app and the
 * database schema.
 *
 * The model response shape in the spec uses `python | javascript | other`.
 * TypeScript is stored separately so the JavaScript runner can strip types,
 * then mapped down with `toModelLanguage` before a model call.
 */
export type Language = "python" | "javascript" | "typescript" | "other";

export type RunnerId = "pyodide" | "javascript";

export type LanguageOption = {
  id: Language;
  label: string;
  shortLabel: string;
  /** Whether answers can be checked by actually running the code. */
  verified: boolean;
  runner: RunnerId | null;
};

export const LANGUAGES: readonly LanguageOption[] = [
  {
    id: "python",
    label: "Python",
    shortLabel: "Python",
    verified: true,
    runner: "pyodide",
  },
  {
    id: "javascript",
    label: "JavaScript",
    shortLabel: "JS",
    verified: true,
    runner: "javascript",
  },
  {
    id: "typescript",
    label: "TypeScript",
    shortLabel: "TS",
    verified: true,
    runner: "javascript",
  },
  {
    id: "other",
    label: "Other language",
    shortLabel: "Other",
    verified: false,
    runner: null,
  },
];

export const LANGUAGE_IDS = LANGUAGES.map((language) => language.id) as [
  Language,
  ...Language[],
];

const LANGUAGES_BY_ID = new Map(
  LANGUAGES.map((language) => [language.id, language]),
);

export function getLanguage(id: Language): LanguageOption {
  const language = LANGUAGES_BY_ID.get(id);
  if (!language) {
    throw new Error(`Unknown language: ${id}`);
  }
  return language;
}

export function isLanguage(value: string): value is Language {
  return LANGUAGES_BY_ID.has(value as Language);
}

export type ModelLanguage = "python" | "javascript" | "other";

/** Collapse the storage-level languages to the three the model knows about. */
export function toModelLanguage(language: Language): ModelLanguage {
  if (language === "typescript") return "javascript";
  return language;
}

/**
 * The model only reports "javascript" for TypeScript. Sniff the code so
 * storage and labels can say TypeScript when it clearly is. Conservative:
 * a miss only costs the label, the same runner checks both.
 */
export function sniffTypeScript(code: string): boolean {
  return (
    /\b(interface|enum)\s+\w+/.test(code) ||
    /:\s*(string|number|boolean|void|any|unknown|never)\b/.test(code)
  );
}

/**
 * Languages the app can name and highlight but cannot run. They are stored
 * under the `other` language id, with the learner-facing name kept beside
 * it so a code header can say "Java" instead of "Other".
 *
 * `shikiId` is the grammar id used for highlighting. Aliases are lowercase
 * names the model might return.
 */
export type OtherLanguage = {
  shikiId: string;
  label: string;
  aliases: readonly string[];
};

export const OTHER_LANGUAGES: readonly OtherLanguage[] = [
  { shikiId: "java", label: "Java", aliases: ["java"] },
  { shikiId: "c", label: "C", aliases: ["c"] },
  {
    shikiId: "cpp",
    label: "C++",
    aliases: ["c++", "cpp", "cplusplus", "c plus plus"],
  },
  {
    shikiId: "csharp",
    label: "C#",
    aliases: ["c#", "csharp", "c sharp", "cs"],
  },
  { shikiId: "go", label: "Go", aliases: ["go", "golang"] },
  { shikiId: "rust", label: "Rust", aliases: ["rust", "rs"] },
  { shikiId: "php", label: "PHP", aliases: ["php"] },
  { shikiId: "ruby", label: "Ruby", aliases: ["ruby", "rb"] },
  { shikiId: "kotlin", label: "Kotlin", aliases: ["kotlin", "kt"] },
  { shikiId: "swift", label: "Swift", aliases: ["swift"] },
  { shikiId: "dart", label: "Dart", aliases: ["dart"] },
  { shikiId: "scala", label: "Scala", aliases: ["scala"] },
  { shikiId: "elixir", label: "Elixir", aliases: ["elixir"] },
  { shikiId: "clojure", label: "Clojure", aliases: ["clojure"] },
  { shikiId: "haskell", label: "Haskell", aliases: ["haskell"] },
  { shikiId: "fsharp", label: "F#", aliases: ["f#", "fsharp", "f sharp"] },
  { shikiId: "lua", label: "Lua", aliases: ["lua"] },
  { shikiId: "perl", label: "Perl", aliases: ["perl"] },
  { shikiId: "r", label: "R", aliases: ["r"] },
  { shikiId: "matlab", label: "MATLAB", aliases: ["matlab", "octave"] },
  {
    shikiId: "sql",
    label: "SQL",
    aliases: ["sql", "mysql", "postgresql", "postgres", "sqlite"],
  },
  { shikiId: "bash", label: "Bash", aliases: ["bash", "sh", "shell", "zsh"] },
  {
    shikiId: "powershell",
    label: "PowerShell",
    aliases: ["powershell", "pwsh"],
  },
  {
    shikiId: "objc",
    label: "Objective-C",
    aliases: ["objective-c", "objective c", "objc"],
  },
  { shikiId: "groovy", label: "Groovy", aliases: ["groovy"] },
  {
    shikiId: "vb",
    label: "Visual Basic",
    aliases: ["vb", "vb.net", "vbnet", "visual basic", "visualbasic"],
  },
  { shikiId: "asm", label: "Assembly", aliases: ["asm", "assembly", "nasm"] },
  { shikiId: "html", label: "HTML", aliases: ["html"] },
  { shikiId: "css", label: "CSS", aliases: ["css"] },
];

const NOT_A_LANGUAGE = new Set([
  "other",
  "unknown",
  "language",
  "none",
  "n/a",
  "na",
  "text",
  "plain text",
]);

function normalizeLanguageKey(value: string): string {
  return value.trim().toLowerCase().replace(/\s+/g, " ");
}

export function resolveOtherLanguage(
  name: string | null | undefined,
): OtherLanguage | null {
  if (!name) return null;
  const key = normalizeLanguageKey(name);
  if (!key) return null;
  return (
    OTHER_LANGUAGES.find((language) => language.aliases.includes(key)) ?? null
  );
}

/**
 * Clean and canonicalise a name the model reported. Returns null when the
 * model said something that is not a language. Unknown but plausible names
 * are kept, so a language outside the catalog still gets a label.
 */
export function cleanLanguageName(
  name: string | null | undefined,
): string | null {
  if (!name) return null;

  const cleaned = name
    .trim()
    .replace(/^`+|`+$/g, "")
    .replace(/\s+/g, " ")
    .replace(/\s*\([^)]*\)\s*$/, "")
    .replace(/\s+language$/i, "");

  if (!cleaned || cleaned.length > 40) return null;
  if (NOT_A_LANGUAGE.has(cleaned.toLowerCase())) return null;
  if (!/[a-z]/i.test(cleaned)) return null;

  const lower = cleaned.toLowerCase();
  if (lower === "python") return "Python";
  if (lower === "javascript" || lower === "js") return "JavaScript";
  if (lower === "typescript" || lower === "ts") return "TypeScript";

  return resolveOtherLanguage(cleaned)?.label ?? cleaned;
}

/**
 * Best-effort name for rows saved before the model reported one. Only
 * high-confidence shapes are matched; the stored name always wins.
 */
export function guessOtherLanguage(code: string): OtherLanguage | null {
  const byId = (shikiId: string) =>
    OTHER_LANGUAGES.find((language) => language.shikiId === shikiId) ?? null;

  if (/^\s*<\?php/m.test(code)) return byId("php");
  if (
    /\busing\s+System(\.[A-Za-z]+)*\s*;|\bConsole\.(WriteLine|Write|ReadLine)\s*\(/.test(
      code,
    )
  ) {
    return byId("csharp");
  }
  if (
    /\bSystem\.out\.(print|println|printf)\s*\(|\bpublic\s+(final\s+)?class\s+\w+/.test(
      code,
    )
  ) {
    return byId("java");
  }
  if (
    /#include\s*<(iostream|vector|string|algorithm|map|set|queue|stack)>|\bstd::/.test(
      code,
    )
  ) {
    return byId("cpp");
  }
  if (/#include\s*<(stdio|stdlib|string|math)\.h>|\bprintf\s*\(/.test(code)) {
    return byId("c");
  }
  if (/^\s*package\s+main\b/m.test(code) && /\bfunc\s+main\s*\(/.test(code)) {
    return byId("go");
  }
  if (/\bfn\s+main\s*\(|\blet\s+mut\b|\bprintln!\s*\(/.test(code)) {
    return byId("rust");
  }
  if (
    /\bimport\s+(Foundation|SwiftUI|UIKit)\b|\bfunc\s+\w+\s*\([^)]*\)\s*->/.test(
      code,
    )
  ) {
    return byId("swift");
  }
  if (/\bfun\s+main\s*\(|\bval\s+\w+\s*:\s*(Int|String|List)/.test(code)) {
    return byId("kotlin");
  }
  if (/^#!\s*.*\b(ba|z|k)?sh\b/m.test(code)) return byId("bash");
  if (/\bSELECT\b[\s\S]{0,200}\bFROM\b/i.test(code)) return byId("sql");
  if (/^\s*<!DOCTYPE\s+html>/i.test(code) || /^\s*<html[\s>]/i.test(code)) {
    return byId("html");
  }

  return null;
}

/**
 * The name shown in a code header. Runnable languages use their fixed
 * label; `other` uses the stored name, then a guess for older rows.
 */
export function displayLanguageName(
  language: string,
  storedLabel: string | null | undefined,
  code?: string,
): string | null {
  if (language === "python") return "Python";
  if (language === "javascript") return "JavaScript";
  if (language === "typescript") return "TypeScript";
  if (language !== "other") return null;

  return (
    cleanLanguageName(storedLabel) ??
    (code ? (guessOtherLanguage(code)?.label ?? null) : null)
  );
}

export type QuestionType = "output" | "bug" | "explain";
export const QUESTION_TYPE_IDS = ["output", "bug", "explain"] as const;

export type AttemptMode = "check" | "trace" | "drill";
export const ATTEMPT_MODE_IDS = ["check", "trace", "drill"] as const;

export type SnippetSource = "pasted" | "bank" | "drill";
export const SNIPPET_SOURCE_IDS = ["pasted", "bank", "drill"] as const;
