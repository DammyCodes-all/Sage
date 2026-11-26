"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";

import { CopyButton } from "@/components/copy-button";
import {
  AI_USE_OPTIONS,
  LEVEL_OPTIONS,
  type AiUseFrequency,
  type Level,
} from "@/lib/study";

type ConsentResult = {
  participantCode: string;
  recoveryCode: string;
};

type ConsentResponse = Partial<ConsentResult> & { error?: string };

export function ConsentForm() {
  const [aiUseFrequency, setAiUseFrequency] = useState<AiUseFrequency | "">("");
  const [level, setLevel] = useState<Level | "">("");
  const [course, setCourse] = useState("");
  const [agreed, setAgreed] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<ConsentResult | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);

    if (!aiUseFrequency) {
      setError("Choose how often you use AI assistants when you code.");
      return;
    }

    if (!agreed) {
      setError(
        "Confirm that you have read the study notice and agree to take part.",
      );
      return;
    }

    setSubmitting(true);

    try {
      const response = await fetch("/api/consent", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          consent: true,
          aiUseFrequency,
          level: level || undefined,
          course: course.trim() || undefined,
        }),
      });

      const data = (await response.json()) as ConsentResponse;

      if (!response.ok || !data.participantCode || !data.recoveryCode) {
        setError(data.error ?? "Something went wrong. Please try again.");
        return;
      }

      setResult({
        participantCode: data.participantCode,
        recoveryCode: data.recoveryCode,
      });
    } catch {
      setError(
        "Could not reach the server. Check your connection and try again.",
      );
    } finally {
      setSubmitting(false);
    }
  }

  if (result) {
    return <RecoveryCodePanel result={result} />;
  }

  return (
    <form onSubmit={handleSubmit} className="card mt-6 p-5 sm:p-7">
      <fieldset>
        <legend className="text-base font-semibold">
          How often do you use AI assistants when you code?
        </legend>
        <p className="mt-1 text-sm text-muted">
          ChatGPT, Copilot, Gemini and similar tools.
        </p>
        <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
          {AI_USE_OPTIONS.map((option) => {
            const selected = aiUseFrequency === option.id;

            return (
              <label
                key={option.id}
                className={`cursor-pointer rounded-xl border px-3 py-3 text-center text-sm transition-colors focus-within:ring-2 focus-within:ring-accent/40 ${
                  selected
                    ? "border-accent bg-accent-soft font-medium text-accent"
                    : "border-border bg-surface hover:bg-surface-muted"
                }`}
              >
                <input
                  type="radio"
                  name="aiUseFrequency"
                  value={option.id}
                  checked={selected}
                  onChange={() => setAiUseFrequency(option.id)}
                  className="sr-only"
                />
                {option.label}
              </label>
            );
          })}
        </div>
      </fieldset>

      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="level" className="field-label">
            Level <span className="font-normal text-muted">(optional)</span>
          </label>
          <select
            id="level"
            value={level}
            onChange={(event) => setLevel(event.target.value as Level | "")}
            className="input"
          >
            <option value="">Select your level</option>
            {LEVEL_OPTIONS.map((option) => (
              <option key={option.id} value={option.id}>
                {option.label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="course" className="field-label">
            Course of study{" "}
            <span className="font-normal text-muted">(optional)</span>
          </label>
          <input
            id="course"
            type="text"
            value={course}
            onChange={(event) => setCourse(event.target.value)}
            maxLength={80}
            placeholder="e.g. Computer Science"
            className="input"
          />
        </div>
      </div>

      <label className="mt-6 flex cursor-pointer items-start gap-3 text-sm leading-6">
        <input
          type="checkbox"
          checked={agreed}
          onChange={(event) => setAgreed(event.target.checked)}
          className="mt-1 size-4 shrink-0"
          style={{ accentColor: "var(--accent)" }}
        />
        <span>
          I have read the study notice and I agree to take part. I understand
          that taking part is voluntary and that my grades are not affected.
        </span>
      </label>

      {error ? (
        <p
          role="alert"
          className="mt-5 rounded-xl border border-danger/40 bg-danger-soft px-4 py-3 text-sm text-danger"
        >
          {error}
        </p>
      ) : null}

      <button
        type="submit"
        disabled={submitting}
        className="btn btn-primary mt-6 w-full sm:w-auto"
      >
        {submitting ? "Creating your code…" : "Create my participant code"}
      </button>
    </form>
  );
}

function RecoveryCodePanel({ result }: { result: ConsentResult }) {
  const router = useRouter();
  const [savedConfirmed, setSavedConfirmed] = useState(false);

  function continueToApp() {
    router.push("/");
    router.refresh();
  }

  return (
    <div className="card mt-6 p-5 sm:p-7">
      <p className="text-xs font-semibold tracking-[0.2em] text-accent uppercase">
        You are in
      </p>
      <h2 className="mt-2 text-xl font-semibold tracking-tight">
        Save your recovery code now
      </h2>
      <p className="mt-2 text-sm leading-6 text-muted">
        This code is shown once. It is the only way to get your history back if
        you clear your browser data or use another device.
      </p>

      <div className="mt-5 rounded-xl border border-border bg-surface-muted p-4">
        <p className="text-xs font-medium text-muted uppercase">
          Participant code
        </p>
        <div className="mt-1.5 flex flex-wrap items-center justify-between gap-3">
          <span className="font-mono text-lg font-semibold tracking-wide">
            {result.participantCode}
          </span>
          <CopyButton value={result.participantCode} />
        </div>
      </div>

      <div className="mt-3 rounded-xl border border-accent/40 bg-accent-soft p-4">
        <p className="text-xs font-medium text-accent uppercase">
          Recovery code
        </p>
        <div className="mt-1.5 flex flex-wrap items-center justify-between gap-3">
          <span className="font-mono text-xl font-semibold tracking-wider text-foreground">
            {result.recoveryCode}
          </span>
          <CopyButton value={result.recoveryCode} />
        </div>
      </div>

      <div className="mt-4 rounded-xl border border-danger/40 bg-danger-soft px-4 py-3 text-sm leading-6 text-danger">
        <strong>
          If you lose this code, your history cannot be recovered.
        </strong>{" "}
        Write it down or save it in a password manager.
      </div>

      <label className="mt-5 flex cursor-pointer items-start gap-3 text-sm leading-6">
        <input
          type="checkbox"
          checked={savedConfirmed}
          onChange={(event) => setSavedConfirmed(event.target.checked)}
          className="mt-1 size-4 shrink-0"
          style={{ accentColor: "var(--accent)" }}
        />
        <span>I have saved my recovery code somewhere safe.</span>
      </label>

      <div className="mt-5">
        <button
          type="button"
          disabled={!savedConfirmed}
          onClick={continueToApp}
          className="btn btn-primary w-full sm:w-auto"
        >
          Continue to Sage
        </button>
      </div>
    </div>
  );
}
