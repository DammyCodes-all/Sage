/**
 * Loads `.env` the way Next.js and drizzle-kit do: values already present in
 * the real environment win, so an explicit DATABASE_URL on the command line
 * still overrides the file.
 */
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";

function loadFile(path) {
  if (!existsSync(path)) return;

  for (const line of readFileSync(path, "utf8").split("\n")) {
    const match = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/i);
    if (!match) continue;

    const [, key, rawValue] = match;
    if (process.env[key] !== undefined) continue;

    process.env[key] = rawValue
      .trim()
      .replace(/^(['"])(.*)\1$/, "$2")
      .replace(/\\n/g, "\n");
  }
}

export function loadEnvFiles(root) {
  loadFile(join(root, ".env"));
  loadFile(join(root, ".env.local"));
}
