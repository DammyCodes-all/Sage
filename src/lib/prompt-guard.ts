/**
 * Shared guard for vague quiz prompts. The quiz screen shows only the
 * pasted code, so a prompt that talks about a modification, an extra
 * line, or a bug mechanism without quoting the exact code leaves the
 * learner guessing what changed.
 */

export const VAGUE_PROMPT_PATTERNS = [
  /buggy/i,
  /modified/i,
  /modification/i,
  /\bextra\b/i,
  /strict/i,
  /inequality/i,
  /\bfixed\b/i,
  /\bvariant\b/i,
  /suppose/i,
  /what if/i,
  /would have/i,
  /should have/i,
  /incorrectly/i,
  /hypothetical/i,
  /single.element/i,
  /final value/i,
  /checks? against/i,
  /when using/i,
  /loop condition/i,
];

export function isVaguePrompt(prompt: string, harness: string): boolean {
  if (VAGUE_PROMPT_PATTERNS.some((re) => re.test(prompt))) return true;
  const extra = (harness ?? "").trim();
  if (extra !== "") {
    if (!prompt.includes("`")) return true;
    const firstLine = extra.split("\n").find((line) => line.trim() !== "");
    if (firstLine) {
      const needle = firstLine.trim().slice(0, 30);
      if (needle.length >= 10 && !prompt.includes(needle.slice(0, 10))) {
        return true;
      }
    }
  }
  return false;
}
