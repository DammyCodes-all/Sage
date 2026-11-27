import { Cancel01Icon, Tick02Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";

import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { CalibrationBar } from "@/components/ui/calibration-bar";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { CodeBlock } from "@/components/ui/code-block";
import { Container } from "@/components/ui/container";
import { EmptyState } from "@/components/ui/empty-state";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Markdown } from "@/components/ui/markdown";
import { NavLink } from "@/components/ui/nav-link";
import { PageHeader } from "@/components/ui/page-header";
import { Section } from "@/components/ui/section";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";

import { ConfidenceScaleDemo } from "./styleguide-demos";
import { highlightCodeToHtml } from "@/lib/code-highlight";

export const metadata: Metadata = {
  title: "Design system",
};

const COLORS = [
  {
    name: "Canvas",
    token: "--background",
    value: "#F5F3EA",
    role: "Page background",
  },
  {
    name: "Surface",
    token: "--surface",
    value: "#FBFAF4",
    role: "Cards and panels",
  },
  {
    name: "Surface muted",
    token: "--surface-muted",
    value: "#E9ECE2",
    role: "Inset areas and quiet fills",
  },
  {
    name: "Ink",
    token: "--foreground",
    value: "#17231C",
    role: "Primary text",
  },
  {
    name: "Muted ink",
    token: "--muted",
    value: "#55645B",
    role: "Secondary text",
  },
  {
    name: "Line",
    token: "--border",
    value: "#D6DBCF",
    role: "Borders and dividers",
  },
  {
    name: "Sage",
    token: "--accent",
    value: "#2C664A",
    role: "Primary action, verified",
  },
  {
    name: "Sage strong",
    token: "--accent-strong",
    value: "#22523B",
    role: "Hover and press",
  },
  {
    name: "Sage soft",
    token: "--accent-soft",
    value: "#E1EEE3",
    role: "Selected and tinted surfaces",
  },
  {
    name: "Amber",
    token: "--warning",
    value: "#8A5A12",
    role: "Unverified and attention",
  },
  {
    name: "Amber soft",
    token: "--warning-soft",
    value: "#FBF4E6",
    role: "Warning surfaces",
  },
  {
    name: "Rust",
    token: "--danger",
    value: "#9E4527",
    role: "Errors and loss",
  },
  {
    name: "Rust soft",
    token: "--danger-soft",
    value: "#FBF0EB",
    role: "Error surfaces",
  },
  {
    name: "Code",
    token: "--code",
    value: "#141F19",
    role: "Code surfaces",
  },
] as const;

const TYPE = [
  {
    name: "Display",
    className: "text-display",
    sample: "Understand the code",
    meta: "clamp(2.5rem, 6.2vw, 4.25rem), 600, -0.035em",
  },
  {
    name: "Headline",
    className: "text-headline",
    sample: "Confidence did not track comprehension.",
    meta: "clamp(1.75rem, 3.6vw, 2.5rem), 600, -0.025em",
  },
  {
    name: "Title",
    className: "text-title",
    sample: "The calibration gap",
    meta: "1.25rem, 600, -0.015em",
  },
  {
    name: "Body",
    className: "text-body",
    sample:
      "Sage turns code an AI assistant gave you into a short quiz, then shows you what it actually does.",
    meta: "1rem, 400, 1.65",
  },
  {
    name: "Small",
    className: "text-small",
    sample: "Your certainty rating is stored with the concepts you miss.",
    meta: "0.875rem, 400, 1.55",
  },
  {
    name: "Label",
    className: "text-label uppercase",
    sample: "Participant code",
    meta: "0.75rem, 600, 0.04em",
  },
  {
    name: "Code",
    className: "font-mono text-code-size",
    sample: "def total(scores):",
    meta: "JetBrains Mono, 0.8125rem, 1.7",
  },
] as const;

const RADII = [
  { name: "xs", className: "rounded-xs", value: "4px" },
  { name: "sm", className: "rounded-sm", value: "6px" },
  { name: "md", className: "rounded-md", value: "8px" },
  { name: "lg", className: "rounded-lg", value: "10px" },
  { name: "xl", className: "rounded-xl", value: "14px" },
  { name: "2xl", className: "rounded-2xl", value: "18px" },
] as const;

const SHADOWS = [
  { name: "xs", className: "shadow-xs" },
  { name: "sm", className: "shadow-sm" },
  { name: "md", className: "shadow-md" },
  { name: "lg", className: "shadow-lg" },
] as const;

const DOS = [
  "Use semantic tokens such as bg-surface, text-muted and border-border.",
  "Keep one primary action per view; everything else is secondary or ghost.",
  "Use mono only for code, participant codes, scores and measurements.",
  "Keep cards at 14px radius; reserve pills for badges and small controls.",
  "Keep interactive targets at least 40px tall on mobile.",
] as const;

const DONTS = [
  "Don't put an uppercase eyebrow above a heading.",
  "Don't use an editorial serif; the voice is technical, not magazine-like.",
  "Don't add a second accent hue; amber means unverified, rust means error.",
  "Don't put shadows on resting cards; the border is the elevation.",
  "Don't use monospace as decoration.",
] as const;

function Demo({
  title,
  description,
  children,
  className,
}: {
  title: string;
  description?: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section className={className}>
      <h3 className="text-title">{title}</h3>
      {description ? (
        <p className="mt-1 text-small text-muted">{description}</p>
      ) : null}
      <div className="mt-4">{children}</div>
    </section>
  );
}

const STYLEGUIDE_CODE = `def total(scores):
    result = -1
    for score in scores:
        result += score
    return result`;

export default async function StyleguidePage() {
  if (process.env.NODE_ENV === "production") {
    notFound();
  }

  const styleguideHtml = await highlightCodeToHtml(STYLEGUIDE_CODE, "python");

  return (
    <>
      <Container className="py-10 sm:py-14">
        <PageHeader
          title="Sage design system"
          description="The tokens, primitives and patterns behind every learner screen. This route is a development tool and is not shipped."
          meta={<Badge tone="accent">Internal, not in production</Badge>}
        />
      </Container>

      <Section tone="surface" id="foundations">
        <Container className="space-y-12">
          <div>
            <h2 className="text-headline">Foundations</h2>
            <p className="mt-2 max-w-measure text-body text-muted">
              Warm paper, ink, sage. Amber marks what has not been verified;
              rust marks loss and error. The same semantic roles remap in dark
              mode.
            </p>
          </div>

          <Demo
            title="Colour"
            description="Light-mode values. Components consume the semantic role, never the raw ramp."
          >
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {COLORS.map((color) => (
                <div key={color.token}>
                  <div
                    className="h-16 rounded-lg border border-border"
                    style={{ backgroundColor: `var(${color.token})` }}
                  />
                  <div className="mt-2 flex items-baseline justify-between gap-3">
                    <p className="text-sm font-medium">{color.name}</p>
                    <p className="font-mono text-[11px] text-muted">
                      {color.value}
                    </p>
                  </div>
                  <p className="mt-0.5 text-xs text-muted">{color.role}</p>
                  <p className="mt-0.5 font-mono text-[10px] text-muted">
                    {color.token}
                  </p>
                </div>
              ))}
            </div>
          </Demo>

          <Demo
            title="Typography"
            description="Instrument Sans for the interface, JetBrains Mono for code and measurement."
          >
            <div className="divide-y divide-border border-y border-border">
              {TYPE.map((type) => (
                <div
                  key={type.name}
                  className="grid gap-2 py-4 sm:grid-cols-[8rem_1fr] sm:gap-6"
                >
                  <div>
                    <p className="text-label text-muted uppercase">
                      {type.name}
                    </p>
                    <p className="mt-1 font-mono text-[10px] leading-4 text-muted">
                      {type.meta}
                    </p>
                  </div>
                  <p className={type.className}>{type.sample}</p>
                </div>
              ))}
            </div>
          </Demo>

          <div className="grid gap-10 lg:grid-cols-2">
            <Demo
              title="Spacing"
              description="4px base unit. Sections breathe at 48 to 64px."
            >
              <div className="space-y-2">
                {[1, 2, 3, 4, 6, 8, 12, 16].map((step) => (
                  <div key={step} className="flex items-center gap-3">
                    <span className="w-8 shrink-0 font-mono text-[11px] text-muted">
                      {step}
                    </span>
                    <span
                      className="h-3 rounded-xs bg-accent-soft"
                      style={{ width: `${step * 0.25}rem` }}
                    />
                    <span className="font-mono text-[10px] text-muted">
                      {step * 4}px
                    </span>
                  </div>
                ))}
              </div>
            </Demo>

            <Demo
              title="Radius"
              description="Soft corners, not pills. Controls use 6px, cards 14px; pills are reserved for badges."
            >
              <div className="grid grid-cols-3 gap-3">
                {RADII.map((radius) => (
                  <div key={radius.name}>
                    <div
                      className={`h-16 border border-border bg-surface-muted ${radius.className}`}
                    />
                    <p className="mt-1.5 text-xs font-medium">{radius.name}</p>
                    <p className="font-mono text-[10px] text-muted">
                      {radius.value}
                    </p>
                  </div>
                ))}
              </div>
            </Demo>
          </div>

          <Demo
            title="Elevation"
            description="Resting cards use a border, not a shadow. Shadows are for lifted states only."
          >
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
              {SHADOWS.map((shadow) => (
                <div
                  key={shadow.name}
                  className={`rounded-xl border border-border bg-surface p-4 ${shadow.className}`}
                >
                  <p className="text-sm font-medium">{shadow.name}</p>
                  <p className="mt-1 font-mono text-[10px] text-muted">
                    shadow-{shadow.name}
                  </p>
                </div>
              ))}
            </div>
          </Demo>

          <Demo
            title="Motion"
            description="One authored moment per view. State changes use 150 to 180ms; reveals use 280ms."
          >
            <div className="flex flex-wrap gap-3">
              <Badge tone="outline">ease-out-quart, 150ms</Badge>
              <Badge tone="outline">ease-out-expo, 280ms</Badge>
              <Badge tone="outline">ease-spring, selection only</Badge>
              <Badge tone="warning">prefers-reduced-motion respected</Badge>
            </div>
          </Demo>
        </Container>
      </Section>

      <Section id="components">
        <Container className="space-y-12">
          <div>
            <h2 className="text-headline">Components</h2>
            <p className="mt-2 max-w-measure text-body text-muted">
              Import primitives from <code>src/components/ui</code>. Variants
              are explicit; do not recreate a button with utility classes.
            </p>
          </div>

          <Demo
            title="Buttons"
            description="Primary for the one action that matters. Secondary for the alternative. Ghost for quiet actions."
          >
            <div className="space-y-5">
              <div className="flex flex-wrap items-center gap-3">
                <Button>Primary</Button>
                <Button variant="secondary">Secondary</Button>
                <Button variant="ghost">Ghost</Button>
                <Button variant="danger">Danger</Button>
                <Button variant="link">Link</Button>
              </div>
              <div className="flex flex-wrap items-center gap-3">
                <Button size="sm">Small</Button>
                <Button size="md">Medium</Button>
                <Button size="lg">Large</Button>
                <Button loading>Loading</Button>
                <Button disabled>Disabled</Button>
              </div>
            </div>
          </Demo>

          <Demo
            title="Badges"
            description="Status, not decoration. Use a dot when the label is a state."
          >
            <div className="flex flex-wrap gap-2">
              <Badge tone="neutral">Neutral</Badge>
              <Badge tone="accent" dot>
                Verified
              </Badge>
              <Badge tone="warning" dot>
                Unverified
              </Badge>
              <Badge tone="danger">Missed</Badge>
              <Badge tone="outline">Phase 4</Badge>
              <Badge tone="code">python</Badge>
            </div>
          </Demo>

          <Demo
            title="Alerts"
            description="One message, one recovery path. The title names the problem."
          >
            <div className="grid gap-3">
              <Alert tone="info" title="This browser is already signed in.">
                Restoring a different code will replace the current participant.
              </Alert>
              <Alert tone="success" title="Your answer was verified.">
                The output was computed by running the code.
              </Alert>
              <Alert tone="warning" title="This language is unverified.">
                There is nothing to run, so the answer comes from the model.
              </Alert>
              <Alert
                tone="danger"
                title="If you lose this code, your history cannot be recovered."
              >
                Write it down or save it in a password manager.
              </Alert>
            </div>
          </Demo>

          <Demo
            title="Fields"
            description="Labels stay visible. Hints and errors are wired with aria-describedby."
          >
            <div className="grid max-w-2xl gap-5 sm:grid-cols-2">
              <Field id="demo-name" label="Participant code">
                <Input id="demo-name" defaultValue="SAGE-7K2M" />
              </Field>
              <Field
                id="demo-level"
                label="Level"
                optional
                hint="Used only for the pilot analysis."
              >
                <Select defaultValue="300">
                  <SelectTrigger id="demo-level" aria-label="Level">
                    <SelectValue placeholder="Select your level" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="100">100 level</SelectItem>
                    <SelectItem value="200">200 level</SelectItem>
                    <SelectItem value="300">300 level</SelectItem>
                    <SelectItem value="400">400 level</SelectItem>
                  </SelectContent>
                </Select>
              </Field>
              <Field
                id="demo-error"
                label="Recovery code"
                error="That code does not match a participant record."
              >
                <Input
                  id="demo-error"
                  defaultValue="ABCD-EFGH"
                  aria-invalid
                  aria-describedby="demo-error-error"
                />
              </Field>
              <Field id="demo-notes" label="Notes" optional>
                <Textarea id="demo-notes" placeholder="Optional context" />
              </Field>
            </div>
          </Demo>

          <Demo
            title="Cards"
            description="A border, 14px radius and generous padding. No shadow at rest."
          >
            <Card className="max-w-md">
              <CardHeader>
                <CardTitle>Attempt summary</CardTitle>
                <CardDescription>
                  Three questions, two correct, one concept to revisit.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted">Confidence gap</span>
                  <span className="font-mono font-semibold">+18 points</span>
                </div>
              </CardContent>
              <CardFooter>
                <Button size="sm">Review answers</Button>
                <Button size="sm" variant="ghost">
                  Back to practice
                </Button>
              </CardFooter>
            </Card>
          </Demo>

          <Demo
            title="Code block"
            description="Pierre Dark highlighting on an elevated editor slab. Language and verification state live in the header."
          >
            <CodeBlock
              className="max-w-xl"
              code={STYLEGUIDE_CODE}
              html={styleguideHtml}
              language="python"
              lineNumbers
              headerAction={
                <Badge tone="accent" dot>
                  Verified
                </Badge>
              }
            />
          </Demo>

          <Demo
            title="Markdown"
            description="Prompts and explanations render light markdown: bold, italic and inline code. Options stay plain text."
          >
            <div className="max-w-xl rounded-xl border border-border bg-surface p-4 sm:p-5">
              <Markdown
                text="What does `find_max` print for `[4, 9, 2]`? **Read** the loop before answering."
                className="text-sm font-medium"
              />
              <Markdown
                text="`largest` starts at the first element and updates whenever a *larger* element `n` is found."
                className="mt-3 text-sm leading-7 text-muted"
              />
            </div>
          </Demo>

          <Demo
            title="Confidence scale"
            description="The signature control. Four points, selected before the answer is revealed."
          >
            <ConfidenceScaleDemo />
          </Demo>

          <Demo
            title="Calibration bar"
            description="Confidence against accuracy on the same scale. Amber is felt certainty; sage is measured accuracy."
          >
            <div className="max-w-md rounded-xl border border-border bg-surface p-5">
              <CalibrationBar
                confidence={90}
                accuracy={64}
                confidenceValue="3.60 / 4"
                accuracyValue="6.40 / 10"
              />
            </div>
          </Demo>

          <Demo
            title="Navigation"
            description="The active route is the only item with a surface. No underlines, no pills on every link."
          >
            <div className="flex flex-wrap gap-1 rounded-lg border border-border bg-surface p-1">
              <NavLink href="/styleguide">Design system</NavLink>
              <NavLink href="/practice">Practice</NavLink>
              <NavLink href="/paste">Check</NavLink>
            </div>
          </Demo>

          <Demo
            title="Empty state"
            description="Say what is missing and what to do next. No illustration required."
          >
            <EmptyState
              title="No attempts yet"
              description="Finish a practice set and your confidence gap will appear here."
              action={<Button size="sm">Open practice</Button>}
            />
          </Demo>
        </Container>
      </Section>

      <Section tone="surface">
        <Container>
          <h2 className="text-headline">Do and don&apos;t</h2>
          <div className="mt-6 grid gap-8 sm:grid-cols-2">
            <div>
              <h3 className="text-title">Do</h3>
              <ul className="mt-3 space-y-2.5">
                {DOS.map((item) => (
                  <li key={item} className="flex items-start gap-2.5 text-sm">
                    <HugeiconsIcon
                      icon={Tick02Icon}
                      aria-hidden
                      className="mt-0.5 size-4 shrink-0 text-accent"
                    />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h3 className="text-title">Don&apos;t</h3>
              <ul className="mt-3 space-y-2.5">
                {DONTS.map((item) => (
                  <li key={item} className="flex items-start gap-2.5 text-sm">
                    <HugeiconsIcon
                      icon={Cancel01Icon}
                      aria-hidden
                      className="mt-0.5 size-4 shrink-0 text-danger"
                    />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </Container>
      </Section>
    </>
  );
}
