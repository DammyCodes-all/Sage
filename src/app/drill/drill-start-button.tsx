"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";

export function DrillStartButton() {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function start() {
    if (busy) return;
    setBusy(true);
    setError(null);
    try {
      const response = await fetch("/api/drill", { method: "POST" });
      const data = (await response.json()) as {
        attemptId?: string;
        error?: string;
      };
      if (!response.ok || !data.attemptId) {
        throw new Error(data.error ?? "Could not build the drill set.");
      }
      router.push(`/quiz/${data.attemptId}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not start drill.");
      setBusy(false);
    }
  }

  return (
    <div>
      {error ? <Alert tone="danger">{error}</Alert> : null}
      <Button
        type="button"
        onClick={start}
        loading={busy}
        disabled={busy}
        className="w-full sm:w-auto"
      >
        {busy ? "Building your set…" : "Start drill"}
      </Button>
    </div>
  );
}
