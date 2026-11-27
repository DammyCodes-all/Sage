import type { Metadata } from "next";

import { ButtonLink } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Container } from "@/components/ui/container";
import { PageHeader } from "@/components/ui/page-header";

export const metadata: Metadata = {
  title: "Page not found",
};

export default function NotFound() {
  return (
    <Container size="measure" className="py-10 sm:py-14">
      <PageHeader
        title="This page is not here"
        description="The link may be old, or the quiz ID may belong to a different browser. Quizzes live in the browser where they were started."
      />
      <Card className="mt-8 p-5 sm:p-7">
        <h2 className="text-base font-semibold">What you can do</h2>
        <ul className="mt-2 list-disc space-y-1.5 pl-5 text-small leading-6 text-muted">
          <li>Start the practice bank from the beginning.</li>
          <li>Check pasted code again from the Check page.</li>
          <li>
            If you cleared your browser data or switched devices, restore your
            history with your recovery code.
          </li>
        </ul>
        <div className="mt-5 flex flex-col gap-3 sm:flex-row">
          <ButtonLink href="/practice">Open practice</ButtonLink>
          <ButtonLink href="/restore" variant="secondary">
            I have a recovery code
          </ButtonLink>
        </div>
      </Card>
    </Container>
  );
}
