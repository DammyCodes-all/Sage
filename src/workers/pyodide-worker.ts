/**
 * Web Worker that runs Python through Pyodide. Only `loadPyodide` and
 * `runPython` are used, so any recent Pyodide build works. Standard input
 * and output are redirected with a preamble, which avoids depending on the
 * stdin hook shapes that change between releases.
 */

declare function importScripts(...urls: string[]): void;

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

const PYODIDE_URL = "https://cdn.jsdelivr.net/pyodide/v0.27.0/full/pyodide.js";

let pyodidePromise: Promise<{
  runPython: (code: string) => unknown;
}> | null = null;

function load(): Promise<{ runPython: (code: string) => unknown }> {
  if (!pyodidePromise) {
    pyodidePromise = (async () => {
      importScripts(PYODIDE_URL);
      const globalScope = self as unknown as {
        loadPyodide: () => Promise<{
          runPython: (code: string) => unknown;
        }>;
      };
      return globalScope.loadPyodide();
    })();
  }
  return pyodidePromise;
}

function preamble(stdin: string): string {
  return [
    "import sys, io",
    `sys.stdin = io.StringIO(${JSON.stringify(stdin)})`,
    "sys.stdout = io.StringIO()",
    "sys.stderr = io.StringIO()",
  ].join("\n");
}

function messageText(error: unknown): string {
  if (error instanceof Error) return error.message;
  return String(error);
}

ctx.onmessage = async (event) => {
  const message = event.data;

  if (message.kind === "load") {
    try {
      await load();
      ctx.postMessage({ kind: "ready" });
    } catch (error) {
      ctx.postMessage({
        kind: "done",
        id: -1,
        ok: false,
        output: messageText(error).slice(0, 300),
      });
    }
    return;
  }

  try {
    const pyodide = await load();
    await pyodide.runPython(preamble(message.stdin));
    try {
      await pyodide.runPython(message.code);
    } catch (error) {
      ctx.postMessage({
        kind: "done",
        id: message.id,
        ok: false,
        output: `error: ${messageText(error).slice(0, 300)}`,
      });
      return;
    }
    const output = await pyodide.runPython("sys.stdout.getvalue()");
    ctx.postMessage({
      kind: "done",
      id: message.id,
      ok: true,
      output: typeof output === "string" ? output : String(output ?? ""),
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
