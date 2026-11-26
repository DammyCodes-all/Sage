import type { Metadata } from "next";
import Link from "next/link";

import { StudyNotice } from "@/components/study-notice";
import { getCurrentProfile } from "@/lib/participant";

import { ConsentForm } from "./consent-form";

export const metadata: Metadata = {
  title: "Study notice and consent",
};

export default async function ConsentPage() {
  const profile = await getCurrentProfile();

  return (
    <div className="mx-auto max-w-2xl px-4 py-10 sm:px-6 sm:py-14">
      <p className="text-xs font-semibold tracking-[0.2em] text-accent uppercase">
        CSC 333 · LASU
      </p>
      <h1 className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">
        Study notice and consent
      </h1>
      <p className="mt-3 leading-7 text-muted">
        Read this before you start. It explains what Sage does, what is stored
        and what you can choose.
      </p>

      {profile ? (
        <div className="card mt-8 p-5 sm:p-7">
          <h2 className="text-base font-semibold">
            You are already taking part
          </h2>
          <p className="mt-2 text-sm leading-6 text-muted">
            This browser is signed in as{" "}
            <span className="font-mono text-foreground">
              {profile.participantCode}
            </span>
            .
          </p>
          <div className="mt-5 flex flex-wrap gap-3">
            <Link href="/" className="btn btn-primary">
              Back home
            </Link>
            <Link href="/restore" className="btn btn-secondary">
              Use a different recovery code
            </Link>
          </div>
        </div>
      ) : (
        <>
          <StudyNotice />
          <ConsentForm />
        </>
      )}
    </div>
  );
}
