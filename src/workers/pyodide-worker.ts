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

type TraceMessage = {
  kind: "trace";
  id: number;
  code: string;
  stdin: string;
};

type LoadMessage = { kind: "load" };

type ReadyMessage = { kind: "ready" };
type DoneMessage = { kind: "done"; id: number; ok: boolean; output: string };
type TraceDoneMessage = {
  kind: "traced";
  id: number;
  ok: boolean;
  steps: { line: number; vars: Record<string, string> }[];
  output: string;
};

const ctx = self as unknown as {
  postMessage: (message: ReadyMessage | DoneMessage | TraceDoneMessage) => void;
  onmessage:
    | ((event: MessageEvent<RunMessage | TraceMessage | LoadMessage>) => void)
    | ((event: MessageEvent<RunMessage | TraceMessage | LoadMessage>) => Promise<void>)
    | null;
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

  if (message.kind === "trace") {
    try {
      const pyodide = await load();
      await pyodide.runPython(preamble(message.stdin));
      const stepsJson = (await pyodide.runPython(
        [
          "import sys, json",
          "_trace_steps = []",
          "def _sage_tracer(frame, event, arg):",
          "    if event == 'line' and frame.f_code.co_filename == '<sage>':",
          "        _snap = {}",
          "        for _k, _v in frame.f_locals.items():",
          "            if _k.startswith('__'):",
          "                continue",
          "            try:",
          "                _s = repr(_v)",
          "            except Exception:",
          "                _s = '<unprintable>'",
          "            _snap[_k] = _s[:120]",
          "        _trace_steps.append({'line': frame.f_lineno, 'vars': _snap})",
          "        return _sage_tracer if len(_trace_steps) < 200 else None",
          "    return _sage_tracer if event == 'call' and frame.f_code.co_filename == '<sage>' else None",
          "_sage_tracer",
          "sys.settrace(_sage_tracer)",
          "try:",
          `    exec(compile(${JSON.stringify(message.code)}, '<sage>', 'exec'), {'__name__': '__main__'})`,
          "finally:",
          "    sys.settrace(None)",
          "_out = sys.stdout.getvalue()",
          "json.dumps({'steps': _trace_steps[:200], 'output': _out})",
        ].join("\n"),
      )) as string;
      const parsed = JSON.parse(stepsJson) as {
        steps: { line: number; vars: Record<string, string> }[];
        output: string;
      };
      ctx.postMessage({
        kind: "traced",
        id: message.id,
        ok: true,
        steps: parsed.steps,
        output: parsed.output,
      });
    } catch (error) {
      ctx.postMessage({
        kind: "traced",
        id: message.id,
        ok: false,
        steps: [],
        output: `error: ${messageText(error).slice(0, 300)}`,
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
