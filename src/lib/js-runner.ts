"use client";

import { transform } from "sucrase";

import type { Language } from "./languages";
import { normalizeOutput } from "./python-runner";

/**
 * Client-side JavaScript runner. Runs inside a Web Worker with the same
 * 5-second timeout as the Python runner, so an infinite loop ends with a
 * terminated worker instead of a frozen page. TypeScript is stripped to
 * JavaScript before anything runs.
 */

export type JSResult =
  | { ok: true; output: string }
  | { ok: false; error: string };

const RUN_TIMEOUT_MS = 5000;

let worker: Worker | null = null;
let nextId = 1;
const pending = new Map<
  number,
  { resolve: (result: JSResult) => void; timer: number }
>();

function spawn(onReady: () => void, onFail: (message: string) => void) {
  const fresh = new Worker(
    new URL("../workers/js-worker.ts", import.meta.url),
  );

  fresh.onmessage = (
    event: MessageEvent<
      | { kind: "ready" }
      | { kind: "done"; id: number; ok: boolean; output: string }
    >,
  ) => {
    const message = event.data;

    if (message.kind === "ready") {
      onReady();
      return;
    }

    const waiter = pending.get(message.id);
    if (!waiter) return;
    pending.delete(message.id);
    window.clearTimeout(waiter.timer);
    waiter.resolve(
      message.ok
        ? { ok: true, output: message.output }
        : { ok: false, error: message.output },
    );
  };

  fresh.onerror = () => {
    onFail("JavaScript could not start. Try again.");
  };

  fresh.postMessage({ kind: "load" });
  return fresh;
}

/** Start the worker on first JavaScript use. Resolves when ready. */
export function ensureJS(): Promise<void> {
  if (worker) return Promise.resolve();

  return new Promise((resolve, reject) => {
    const fresh = spawn(
      () => {
        worker = fresh;
        resolve();
      },
      (message) => {
        fresh.terminate();
        reject(new Error(message));
      },
    );
  });
}

export function runJS(code: string, stdin: string): Promise<JSResult> {
  if (!worker) {
    return Promise.resolve({ ok: false, error: "JavaScript is not loaded yet." });
  }

  const active = worker;
  const id = nextId++;

  return new Promise((resolve) => {
    const timer = window.setTimeout(() => {
      pending.delete(id);
      active.terminate();
      worker = null;
      resolve({ ok: false, error: "Timed out after 5 seconds." });
    }, RUN_TIMEOUT_MS);

    pending.set(id, { resolve, timer });
    active.postMessage({ kind: "run", id, code, stdin });
  });
}

/** Strip TypeScript types so the worker always runs plain JavaScript. */
export function stripTypeScript(code: string, language: Language): string {
  if (language !== "typescript") return code;
  try {
    return transform(code, { transforms: ["typescript"] }).code;
  } catch {
    return code;
  }
}

export type JSVerdict = { keep: true; correctIndex: number } | { keep: false };

/**
 * Execution decides, the same rule as Python. The correct option is the
 * one that equals the real stdout. Bug questions also run the fixed code
 * and keep only diverging pairs. "last-line" scope checks the FULL claim
 * against the FULL run, then answers from the final line.
 */
export async function verifyJSQuestion(question: {
  code: string;
  language: Language;
  type: "output" | "bug";
  options: string[];
  stdin: string;
  harness: string;
  scope?: "full" | "last-line";
  claimedStdout: string;
  variantCode?: string | null;
  fixedCode: string | null;
  claimedFixedStdout: string | null;
}): Promise<JSVerdict> {
  const shown =
    question.variantCode && question.variantCode.trim() !== ""
      ? question.variantCode
      : question.code;
  const plain = stripTypeScript(
    question.harness ? `${shown}\n${question.harness}` : shown,
    question.language,
  );
  const actual = await runJS(plain, question.stdin);

  if (!actual.ok) {
    if (
      actual.error.includes("Timed out") ||
      actual.error.includes("not loaded")
    ) {
      return { keep: false };
    }
  }
  const actualOutput = actual.ok ? actual.output : actual.error;

  if (
    normalizeOutput(actualOutput) !== normalizeOutput(question.claimedStdout)
  ) {
    return { keep: false };
  }

  const targetOutput =
    question.scope === "last-line"
      ? (normalizeOutput(actualOutput).split("\n").pop() ?? "")
      : actualOutput;

  const correctIndex = question.options.findIndex(
    (option) => normalizeOutput(option) === normalizeOutput(targetOutput),
  );

  if (correctIndex === -1) return { keep: false };

  if (question.type === "bug") {
    if (!question.fixedCode || question.claimedFixedStdout === null) {
      return { keep: false };
    }
    const fixedPlain = stripTypeScript(
      question.harness
        ? `${question.fixedCode}\n${question.harness}`
        : question.fixedCode,
      question.language,
    );
    const fixed = await runJS(fixedPlain, question.stdin);
    if (!fixed.ok) {
      if (
        fixed.error.includes("Timed out") ||
        fixed.error.includes("not loaded")
      ) {
        return { keep: false };
      }
    }
    const fixedOutput = fixed.ok ? fixed.output : fixed.error;
    if (
      normalizeOutput(fixedOutput) !==
      normalizeOutput(question.claimedFixedStdout)
    ) {
      return { keep: false };
    }
    if (normalizeOutput(fixedOutput) === normalizeOutput(actualOutput)) {
      return { keep: false };
    }
  }

  return { keep: true, correctIndex };
}
