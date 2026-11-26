"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";

type RestoreResponse = {
  participantCode?: string;
  error?: string;
};

export function RestoreForm() {
  const router = useRouter();
  const [recoveryCode, setRecoveryCode] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);

    if (recoveryCode.trim().length < 8) {
      setError("Enter the full recovery code you saved when you started.");
      return;
    }

    setSubmitting(true);

    try {
      const response = await fetch("/api/restore", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ recoveryCode }),
      });

      const data = (await response.json()) as RestoreResponse;

      if (!response.ok || !data.participantCode) {
        setError(
          data.error ?? "Could not restore your history. Please try again.",
        );
        return;
      }

      // Refresh so the new cookie is picked up by the server components.
      router.push("/");
      router.refresh();
    } catch {
      setError(
        "Could not reach the server. Check your connection and try again.",
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="card mt-6 p-5 sm:p-7">
      <label htmlFor="recoveryCode" className="field-label">
        Recovery code
      </label>
      <input
        id="recoveryCode"
        type="text"
        value={recoveryCode}
        onChange={(event) => setRecoveryCode(event.target.value.toUpperCase())}
        placeholder="ABCD-EFGH-JKLM-NPQR"
        autoComplete="off"
        autoCapitalize="characters"
        spellCheck={false}
        maxLength={32}
        className="input font-mono tracking-wider"
      />
      <p className="mt-2 text-xs text-muted">
        Dashes and capitals do not matter. The code was shown once when you
        started.
      </p>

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
        className="btn btn-primary mt-5 w-full sm:w-auto"
      >
        {submitting ? "Restoring…" : "Restore my history"}
      </button>
    </form>
  );
}
