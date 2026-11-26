import type { Metadata } from "next";

import { Badge } from "@/components/ui/badge";
import { Container } from "@/components/ui/container";
import { PageHeader } from "@/components/ui/page-header";
import { requireProfile } from "@/lib/participant";

import { PasteForm } from "./paste-form";

export const metadata: Metadata = {
  title: "Check and trace",
};

export default async function PastePage() {
  await requireProfile();

  return (
    <Container size="measure" className="py-10 sm:py-14">
      <PageHeader
        title="Paste code and check it"
        description="Pick the language, paste up to about 60 lines, and answer 3 to 5 questions on what it does."
        meta={<Badge tone="accent">Phase 3: Generate</Badge>}
      />
      <PasteForm />
    </Container>
  );
}
