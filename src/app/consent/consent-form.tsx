"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";

import { CopyButton } from "@/components/copy-button";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Field, fieldDescribedBy } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { RadioCardGroup } from "@/components/ui/radio-card-group";
import { Select } from "@/components/ui/select";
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
    <form onSubmit={handleSubmit} noValidate>
      <Card className="mt-6">
        <CardHeader>
          <CardTitle>Tell us about your AI use</CardTitle>
          <CardDescription>
            This is the same self-reported question used in the baseline study.
            It is stored with your participant code only.
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-6">
          <RadioCardGroup
            name="aiUseFrequency"
            legend="How often do you use AI assistants when you code?"
            description="ChatGPT, Copilot, Gemini and similar tools."
            options={AI_USE_OPTIONS}
            value={aiUseFrequency}
            onChange={(value) => setAiUseFrequency(value as AiUseFrequency)}
            columns={4}
          />

          <div className="grid gap-4 sm:grid-cols-2">
            <Field id="level" label="Level" optional>
              <Select
                id="level"
                value={level}
                onChange={(event) => setLevel(event.target.value as Level | "")}
              >
                <option value="">Select your level</option>
                {LEVEL_OPTIONS.map((option) => (
                  <option key={option.id} value={option.id}>
                    {option.label}
                  </option>
                ))}
              </Select>
            </Field>

            <Field
              id="course"
              label="Course of study"
              optional
              hint="Up to 80 characters."
            >
              <Input
                id="course"
                type="text"
                value={course}
                onChange={(event) => setCourse(event.target.value)}
                maxLength={80}
                placeholder="e.g. Computer Science"
                aria-describedby={fieldDescribedBy("course", {
                  hint: "Up to 80 characters.",
                })}
              />
            </Field>
          </div>

          <div className="rounded-lg border border-border bg-surface-muted p-4">
            <label className="flex cursor-pointer items-start gap-3 text-sm leading-6">
              <Checkbox
                checked={agreed}
                onChange={(event) => setAgreed(event.target.checked)}
              />
              <span>
                I have read the study notice and I agree to take part. I
                understand that taking part is voluntary and that my grades are
                not affected.
              </span>
            </label>
          </div>

          {error ? <Alert tone="danger">{error}</Alert> : null}

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <Button
              type="submit"
              loading={submitting}
              className="w-full sm:w-auto"
            >
              {submitting
                ? "Creating your code…"
                : "Create my participant code"}
            </Button>
            <p className="text-xs text-muted">
              You will see a recovery code next.
            </p>
          </div>
        </CardContent>
      </Card>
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
    <Card className="mt-6">
      <CardHeader>
        <Badge tone="accent" dot>
          Participant ready
        </Badge>
        <CardTitle className="mt-3">Save your recovery code now</CardTitle>
        <CardDescription>
          This code is shown once. It is the only way to get your history back
          if you clear your browser data or use another device.
        </CardDescription>
      </CardHeader>

      <CardContent className="space-y-3">
        <div className="rounded-lg border border-border bg-surface-muted p-4">
          <p className="text-label text-muted uppercase">Participant code</p>
          <div className="mt-1.5 flex flex-wrap items-center justify-between gap-3">
            <span className="font-mono text-lg font-semibold tracking-wide">
              {result.participantCode}
            </span>
            <CopyButton value={result.participantCode} />
          </div>
        </div>

        <div className="rounded-lg border border-accent/30 bg-accent-soft p-4">
          <p className="text-label text-accent uppercase">Recovery code</p>
          <div className="mt-1.5 flex flex-wrap items-center justify-between gap-3">
            <span className="font-mono text-lg font-semibold tracking-wider text-foreground sm:text-xl">
              {result.recoveryCode}
            </span>
            <CopyButton value={result.recoveryCode} />
          </div>
        </div>

        <Alert
          tone="danger"
          title="If you lose this code, your history cannot be recovered."
        >
          Write it down or save it in a password manager.
        </Alert>

        <div className="rounded-lg border border-border bg-surface-muted p-4">
          <label className="flex cursor-pointer items-start gap-3 text-sm leading-6">
            <Checkbox
              checked={savedConfirmed}
              onChange={(event) => setSavedConfirmed(event.target.checked)}
            />
            <span>I have saved my recovery code somewhere safe.</span>
          </label>
        </div>

        <Button
          type="button"
          disabled={!savedConfirmed}
          onClick={continueToApp}
          className="w-full sm:w-auto"
        >
          Continue to Sage
        </Button>
      </CardContent>
    </Card>
  );
}
