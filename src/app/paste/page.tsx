import type { Metadata } from "next";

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
    <Container size="measure" className="py-10 sm:py-14 lg:mx-0">
      <PageHeader
        title="Check this code"
        description="Paste code an AI assistant gave you. The language is detected for you, then you answer 3 to 5 questions on what it does."
      />
      <PasteForm />
    </Container>
  );
}
