import type { Metadata } from "next";
import Link from "next/link";

import { getCurrentProfile } from "@/lib/participant";

import { RestoreForm } from "./restore-form";

export const metadata: Metadata = {
  title: "Restore your history",
};

export default async function RestorePage() {
  const profile = await getCurrentProfile();

  return (
    <div className="mx-auto max-w-xl px-4 py-12 sm:px-6 sm:py-16">
      <p className="text-xs font-semibold tracking-[0.2em] text-accent uppercase">
        Participant identity
      </p>
      <h1 className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">
        Restore your history
      </h1>
      <p className="mt-3 leading-7 text-muted">
        Enter the recovery code you saved when you started. It looks like{" "}
        <span className="font-mono text-sm text-foreground">
          ABCD-EFGH-JKLM-NPQR
        </span>
        .
      </p>

      {profile ? (
        <p className="mt-4 rounded-xl border border-border bg-surface-muted px-4 py-3 text-sm leading-6 text-muted">
          This browser is currently signed in as{" "}
          <span className="font-mono text-foreground">
            {profile.participantCode}
          </span>
          . Restoring a different code will replace it.
        </p>
      ) : null}

      <RestoreForm />

      <p className="mt-6 text-sm text-muted">
        No recovery code?{" "}
        <Link
          href="/consent"
          className="font-medium text-accent hover:underline"
        >
          Start a new participant record
        </Link>
        .
      </p>
    </div>
  );
}
