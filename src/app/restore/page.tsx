import type { Metadata } from "next";
import Link from "next/link";

import { Alert } from "@/components/ui/alert";
import { Container } from "@/components/ui/container";
import { PageHeader } from "@/components/ui/page-header";
import { getCurrentProfile } from "@/lib/participant";

import { RestoreForm } from "./restore-form";

export const metadata: Metadata = {
  title: "Restore your history",
};

export default async function RestorePage() {
  const profile = await getCurrentProfile();

  return (
    <Container size="form" className="py-10 sm:py-14">
      <PageHeader
        title="Restore your history"
        description={
          <>
            Enter the recovery code you saved when you started. It looks like{" "}
            <span className="font-mono text-[0.9em] text-foreground">
              ABCD-EFGH-JKLM-NPQR
            </span>
            .
          </>
        }
      />

      {profile ? (
        <Alert tone="info" className="mt-6">
          This browser is currently signed in as{" "}
          <span className="font-mono text-foreground">
            {profile.participantCode}
          </span>
          . Restoring a different code will replace it.
        </Alert>
      ) : null}

      <RestoreForm />

      <p className="mt-6 text-sm text-muted">
        No recovery code?{" "}
        <Link
          href="/consent"
          className="font-medium text-accent underline-offset-4 hover:underline"
        >
          Start a new participant record
        </Link>
        .
      </p>
    </Container>
  );
}
