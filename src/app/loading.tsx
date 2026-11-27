import { Card } from "@/components/ui/card";
import { Container } from "@/components/ui/container";
import { PageHeader } from "@/components/ui/page-header";

export default function Loading() {
  return (
    <Container size="measure" className="py-10 sm:py-14" aria-busy="true">
      <PageHeader
        title="Loading…"
        description="Fetching your questions. This is usually quick."
      />
      <Card className="mt-8 p-5 sm:p-7">
        <div className="animate-pulse space-y-3" aria-hidden>
          <div className="h-4 w-2/3 rounded bg-surface-muted" />
          <div className="h-4 w-1/2 rounded bg-surface-muted" />
          <div className="h-10 w-full rounded-lg bg-surface-muted" />
          <div className="h-10 w-full rounded-lg bg-surface-muted" />
        </div>
        <p className="sr-only">Loading your content.</p>
      </Card>
    </Container>
  );
}
