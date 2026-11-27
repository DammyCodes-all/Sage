import type { Metadata } from "next";

import { StudyNotice } from "@/components/study-notice";
import { Badge } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Container } from "@/components/ui/container";
import { PageHeader } from "@/components/ui/page-header";
import { shortParticipantCode } from "@/lib/identity";
import { getCurrentProfile } from "@/lib/participant";

import { ConsentForm } from "./consent-form";

export const metadata: Metadata = {
  title: "Study notice and consent",
};

export default async function ConsentPage() {
  const profile = await getCurrentProfile();

  return (
    <Container size="measure" className="py-10 sm:py-14">
      <PageHeader
        title="Study notice and consent"
        description="Read this before you start. It explains what Sage does, what is stored and what you can choose."
        meta={<Badge tone="accent">CSC 333, LASU</Badge>}
      />

      {profile ? (
        <Card className="mt-8 p-5 sm:p-7">
          <h2 className="text-base font-semibold">
            You are already taking part
          </h2>
          <p className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-small leading-6 text-muted">
            This browser is signed in as
            <Badge
              tone="neutral"
              title={profile.participantCode}
              className="font-mono text-[10px]"
            >
              {shortParticipantCode(profile.participantCode)}
            </Badge>
            <span>
              Full code on the{" "}
              <ButtonLink href="/restore" variant="link" className="px-0">
                restore page
              </ButtonLink>{" "}
              if you need to quote it.
            </span>
          </p>
          <div className="mt-5 flex flex-wrap gap-3">
            <ButtonLink href="/">Back home</ButtonLink>
            <ButtonLink href="/restore" variant="secondary">
              Use a different recovery code
            </ButtonLink>
          </div>
        </Card>
      ) : (
        <>
          <StudyNotice />
          <ConsentForm />
        </>
      )}
    </Container>
  );
}
