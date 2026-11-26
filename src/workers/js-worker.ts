/**
 * Web Worker that runs JavaScript (and TypeScript stripped to JavaScript
 * before it gets here). Mirrors the Pyodide worker protocol so the client
 * can swap runners without changing the app.
 *
 * Standard input is exposed three ways because pasted snippets vary:
 * `prompt()` returns the next line, `readline()` does the same, and
 * `__stdin` holds the raw string. Standard output is whatever reaches
 * `console.log`, joined with newlines like the Python runner does.
 */

type RunMessage = {
  kind: "run";
  id: number;
  code: string;
  stdin: string;
};

type LoadMessage = { kind: "load" };

type ReadyMessage = { kind: "ready" };
type DoneMessage = { kind: "done"; id: number; ok: boolean; output: string };

const ctx = self as unknown as {
  postMessage: (message: ReadyMessage | DoneMessage) => void;
  onmessage: ((event: MessageEvent<RunMessage | LoadMessage>) => void) | null;
};

export {};

function formatArg(value: unknown): string {
  if (typeof value === "string") return value;
  if (typeof value === "undefined") return "undefined";
  if (value === null) return "null";
  if (typeof value === "object") {
    try {
      return JSON.stringify(value) ?? String(value);
    } catch {
      return String(value);
    }
  }
  return String(value);
}

function messageText(error: unknown): string {
  if (error instanceof Error) return error.message;
  return String(error);
}

const AsyncFunction = Object.getPrototypeOf(
  async function () {},
).constructor as new (
  ...args: string[]
) => (...inner: unknown[]) => Promise<unknown>;

ctx.onmessage = async (event) => {
  const message = event.data;

  if (message.kind === "load") {
    ctx.postMessage({ kind: "ready" });
    return;
  }

  const out: string[] = [];

  try {
    const stdin = message.stdin ?? "";
    const stdinLines = stdin === "" ? [] : stdin.split(/\r\n?|\n/);
    let cursor = 0;

    const nextLine = (): string => {
      if (cursor >= stdinLines.length) return "";
      const line = stdinLines[cursor];
      cursor += 1;
      return line ?? "";
    };

    const sandboxConsole = {
      log: (...args: unknown[]) => {
        out.push(args.map(formatArg).join(" "));
      },
      info: (...args: unknown[]) => {
        out.push(args.map(formatArg).join(" "));
      },
      warn: (...args: unknown[]) => {
        out.push(args.map(formatArg).join(" "));
      },
    };

    const runner = new AsyncFunction(
      "__stdin",
      "__stdinLines",
      "prompt",
      "readline",
      "console",
      `"use strict";\n${message.code}\n`,
    );

    await runner(stdin, [...stdinLines], nextLine, nextLine, sandboxConsole);

    ctx.postMessage({
      kind: "done",
      id: message.id,
      ok: true,
      output: out.join("\n"),
    });
  } catch (error) {
    ctx.postMessage({
      kind: "done",
      id: message.id,
      ok: false,
      output: `error: ${messageText(error).slice(0, 300)}`,
    });
  }
};
