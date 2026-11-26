"use client";

import { Download01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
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
  const [levelError, setLevelError] = useState<string | null>(null);
  const [courseError, setCourseError] = useState<string | null>(null);
  const [result, setResult] = useState<ConsentResult | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setLevelError(null);
    setCourseError(null);

    if (!aiUseFrequency) {
      setError("Choose how often you use AI assistants when you code.");
      return;
    }

    if (!level) {
      setLevelError("Select your level.");
      return;
    }

    if (course.trim().length === 0) {
      setCourseError("Enter your course of study.");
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
          level,
          course: course.trim(),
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
          <CardTitle>About you</CardTitle>
          <CardDescription>
            Background for the pilot analysis. Stored with your participant code
            only.
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field id="level" label="Level" error={levelError ?? undefined}>
              <Select
                value={level}
                onValueChange={(value) => {
                  setLevel(value as Level);
                  setLevelError(null);
                }}
              >
                <SelectTrigger
                  id="level"
                  aria-label="Level"
                  invalid={levelError !== null}
                  aria-describedby={levelError ? "level-error" : undefined}
                >
                  <SelectValue placeholder="Select your level" />
                </SelectTrigger>
                <SelectContent>
                  {LEVEL_OPTIONS.map((option) => (
                    <SelectItem key={option.id} value={option.id}>
                      {option.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </Field>

            <Field
              id="course"
              label="Course of study"
              error={courseError ?? undefined}
              hint={
                courseError
                  ? undefined
                  : course.length >= 60
                    ? `${course.length} of 80 characters`
                    : undefined
              }
            >
              <Input
                id="course"
                type="text"
                value={course}
                onChange={(event) => {
                  setCourse(event.target.value);
                  setCourseError(null);
                }}
                maxLength={80}
                placeholder="e.g. Computer Science"
                aria-invalid={courseError !== null || undefined}
                aria-describedby={fieldDescribedBy("course", {
                  hint:
                    course.length >= 60
                      ? `${course.length} of 80 characters`
                      : undefined,
                  error: courseError ?? undefined,
                })}
              />
            </Field>
          </div>

          <RadioCardGroup
            name="aiUseFrequency"
            legend="How often do you use AI assistants when you code?"
            description="ChatGPT, Copilot, Gemini and similar tools. The same question used in the baseline study."
            options={AI_USE_OPTIONS}
            value={aiUseFrequency}
            onChange={(value) => setAiUseFrequency(value as AiUseFrequency)}
          />

          <div className="rounded-lg border border-border bg-surface-muted p-4">
            <label className="flex cursor-pointer items-start gap-3 text-sm leading-6">
              <Checkbox
                checked={agreed}
                onCheckedChange={(value) => setAgreed(value === true)}
                className="mt-1"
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

  function continueToApp() {
    router.push("/");
    router.refresh();
  }

  function downloadCodes() {
    const text = [
      "Sage recovery codes",
      "Keep this file somewhere safe.",
      "",
      `Participant code: ${result.participantCode}`,
      `Recovery code: ${result.recoveryCode}`,
      "",
      "The recovery code is the only way to get your history back if you",
      "clear your browser data or use another device. Enter it on the",
      "Restore page.",
    ].join("\n");

    const url = URL.createObjectURL(new Blob([text], { type: "text/plain" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = "sage-recovery-code.txt";
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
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
          Copy it, or download it as a file and keep it somewhere safe.
        </Alert>

        <div className="flex flex-col gap-3 sm:flex-row">
          <Button
            type="button"
            onClick={continueToApp}
            className="w-full sm:w-auto"
          >
            Continue to Sage
          </Button>
          <Button
            type="button"
            variant="secondary"
            onClick={downloadCodes}
            className="w-full sm:w-auto"
          >
            <HugeiconsIcon
              icon={Download01Icon}
              aria-hidden
              className="size-4"
            />
            Download codes
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
