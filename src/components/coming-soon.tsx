import type { ReactNode } from "react";

import { Badge } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Container } from "@/components/ui/container";
import { PageHeader } from "@/components/ui/page-header";

type ComingSoonProps = {
  phase: string;
  title: string;
  description?: string;
  children: ReactNode;
};

export function ComingSoon({
  phase,
  title,
  description,
  children,
}: ComingSoonProps) {
  return (
    <Container size="measure" className="py-10 sm:py-14">
      <PageHeader
        title={title}
        description={description}
        meta={<Badge tone="accent">{phase}</Badge>}
      />
      <Card className="mt-8 p-5 sm:p-7">
        <div className="space-y-3 text-small leading-6 text-muted">
          {children}
        </div>
        <div className="mt-6 border-t border-border pt-5">
          <ButtonLink href="/" variant="secondary">
            Back home
          </ButtonLink>
        </div>
      </Card>
    </Container>
  );
}
