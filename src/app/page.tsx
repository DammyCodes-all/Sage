import {
  ArrowRight02Icon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";

import { LandingField } from "@/components/landing-field";
import { Badge } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button";
import { CalibrationBar } from "@/components/ui/calibration-bar";
import { Container } from "@/components/ui/container";
import { Section } from "@/components/ui/section";
import { getCurrentProfile } from "@/lib/participant";

export default async function HomePage() {
  const profile = await getCurrentProfile();

  return (
    <>
      <Container
        size="page"
        className="pt-10 pb-10 sm:pt-20 sm:pb-16 lg:pt-24 lg:pb-20"
      >
        <div className="mx-auto flex w-full max-w-[64rem] flex-col items-center text-center">
          <h1 className="max-w-[20ch] text-display">
            Know the code before you trust it.
          </h1>
          <p className="mt-5 max-w-[52ch] text-body text-muted sm:text-lg sm:leading-8">
            Paste in code you did not write. Answer a few quick questions.
            Find the gap between feeling sure and being right.
          </p>

          <div className="mt-8 flex w-full flex-col items-stretch gap-3 sm:w-auto sm:flex-row sm:items-center">
            <ButtonLink href={profile ? "/paste" : "/consent"} size="lg">
              {profile ? "Check your code" : "Read the notice and start"}
              <HugeiconsIcon
                icon={ArrowRight02Icon}
                aria-hidden
                className="size-4"
              />
            </ButtonLink>
            <ButtonLink
              href={profile ? "/progress" : "/restore"}
              variant="secondary"
              size="lg"
              className="hidden sm:inline-flex"
            >
              {profile ? "View progress" : "I have a recovery code"}
            </ButtonLink>
          </div>
          <p className="mt-5 text-xs text-muted">
            No name. No email. No matric number.
          </p>
        </div>

        <div className="mx-auto mt-8 w-full max-w-[64rem] sm:mt-12">
          <LandingField className="h-28 w-full sm:h-80" />
        </div>
      </Container>

      <Section tone="default">
        <Container size="page">
          <div className="mx-auto w-full max-w-[40rem] text-center">
            <Badge tone="outline">CSC 333 study</Badge>
            <h2 className="mt-4 text-headline">
              Sure does not mean right.
            </h2>
            <p className="mx-auto mt-3 max-w-[48ch] text-body text-muted">
              Confidence averaged 3.60 out of 4 while scores averaged 6.40
              out of 10. Feeling sure had no link to being right.
            </p>

            <div className="mt-6 rounded-xl border border-border bg-surface p-5 text-left sm:p-8">
              <CalibrationBar
                confidence={90}
                accuracy={64}
                confidenceLabel="How sure you felt"
                accuracyLabel="How you scored"
                confidenceValue="3.60 / 4"
                accuracyValue="6.40 / 10"
              />
              <p className="mt-4 border-t border-border pt-3 text-xs leading-5 text-muted">
                Confidence shown on a 100 point scale.
              </p>
            </div>

            <div className="mt-8 flex flex-col items-center gap-3">
              <ButtonLink
                href={profile ? "/practice" : "/consent"}
                size="lg"
                className="w-full sm:w-auto"
              >
                {profile ? "Open practice" : "Read the notice"}
                <HugeiconsIcon
                  icon={ArrowRight02Icon}
                  aria-hidden
                  className="size-4"
                />
              </ButtonLink>
              <p className="text-xs text-muted">Under a minute to start.</p>
            </div>
          </div>
        </Container>
      </Section>
    </>
  );
}
