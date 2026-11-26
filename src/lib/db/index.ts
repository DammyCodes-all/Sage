import { mkdirSync } from "node:fs";
import { dirname } from "node:path";

import { createClient, type Client } from "@libsql/client";
import { drizzle } from "drizzle-orm/libsql";

import { getDatabaseUrl, getTursoAuthToken } from "../env";
import * as schema from "./schema";

/**
 * One client for the whole process. The same code points at a local SQLite
 * file in development and at Turso in production — only DATABASE_URL and
 * TURSO_AUTH_TOKEN change.
 */
function ensureLocalDirectory(url: string): void {
  if (!url.startsWith("file:")) return;

  const path = url.slice("file:".length);
  if (!path || path.startsWith(":")) return;

  mkdirSync(dirname(path), { recursive: true });
}

const url = getDatabaseUrl();
ensureLocalDirectory(url);

const globalForDb = globalThis as typeof globalThis & {
  __sageLibsql?: Client;
};

const client =
  globalForDb.__sageLibsql ??
  createClient({ url, authToken: getTursoAuthToken() });

globalForDb.__sageLibsql = client;

export const db = drizzle(client, { schema });
export { client };
