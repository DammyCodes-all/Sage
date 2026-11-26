"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";

export function StartPracticeButton({
  disabled = false,
}: {
  disabled?: boolean;
}) {
  const router = useRouter();
  const [starting, setStarting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleStart() {
    setError(null);
    setStarting(true);

    try {
      const response = await fetch("/api/attempts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mode: "check" }),
      });

      const data = (await response.json()) as {
        attemptId?: string;
        error?: string;
      };

      if (!response.ok || !data.attemptId) {
        setError(data.error ?? "Could not start. Please try again.");
        return;
      }

      router.push(`/quiz/${data.attemptId}`);
    } catch {
      setError("Could not reach the server. Check your connection.");
    } finally {
      setStarting(false);
    }
  }

  return (
    <div>
      <Button
        type="button"
        onClick={handleStart}
        loading={starting}
        disabled={disabled}
        className="w-full sm:w-auto"
      >
        {starting ? "Starting…" : "Start the 10-question run"}
      </Button>
      {error ? (
        <Alert tone="danger" className="mt-3">
          {error}
        </Alert>
      ) : null}
    </div>
  );
}
