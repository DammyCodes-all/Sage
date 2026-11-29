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

export type QuestionType = "output" | "bug" | "explain";
export const QUESTION_TYPE_IDS = ["output", "bug", "explain"] as const;

export type AttemptMode = "check" | "trace" | "drill";
export const ATTEMPT_MODE_IDS = ["check", "trace", "drill"] as const;

export type SnippetSource = "pasted" | "bank" | "drill";
export const SNIPPET_SOURCE_IDS = ["pasted", "bank", "drill"] as const;
