"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";

import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";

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
    <form onSubmit={handleSubmit} noValidate>
      <Card className="mt-6 p-5 sm:p-6">
        <Field
          id="recoveryCode"
          label="Recovery code"
          hint="Dashes and capitals do not matter. The code was shown once when you started."
        >
          <Input
            id="recoveryCode"
            type="text"
            value={recoveryCode}
            onChange={(event) =>
              setRecoveryCode(event.target.value.toUpperCase())
            }
            placeholder="ABCD-EFGH-JKLM-NPQR"
            autoComplete="off"
            autoCapitalize="characters"
            spellCheck={false}
            maxLength={32}
            aria-invalid={Boolean(error)}
            aria-describedby={
              error ? "recoveryCode-error" : "recoveryCode-hint"
            }
            className="font-mono tracking-wider"
          />
        </Field>

        {error ? (
          <Alert tone="danger" className="mt-5">
            {error}
          </Alert>
        ) : null}

        <Button
          type="submit"
          loading={submitting}
          className="mt-5 w-full sm:w-auto"
        >
          {submitting ? "Restoring…" : "Restore my history"}
        </Button>
      </Card>
    </form>
  );
}
