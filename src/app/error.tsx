"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Container } from "@/components/ui/container";
import { PageHeader } from "@/components/ui/page-header";

/**
 * Route-level fallback: failed model calls, worker timeouts, lost
 * connections. Offers a retry first, then the safe paths that never need
 * the network for generation.
 */
export default function RouteError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const router = useRouter();

  useEffect(() => {
    console.error("Route error", error);
  }, [error]);

  return (
    <Container size="measure" className="py-10 sm:py-14">
      <PageHeader
        title="Something interrupted this page"
        description="This can be a dropped connection, a timed-out code run, or a model reply that did not parse. Nothing you answered is lost: saved answers stay saved."
      />
      <Card className="mt-8 p-5 sm:p-7">
        <div className="flex flex-col gap-3 sm:flex-row">
          <Button type="button" onClick={() => reset()}>
            Try again
          </Button>
          <Button
            type="button"
            variant="secondary"
            onClick={() => window.location.reload()}
          >
            Reload the page
          </Button>
        </div>
        <p className="mt-4 text-small leading-6 text-muted">
          Still stuck? The practice bank needs no model and no code run, so it
          works even on a weak connection.
        </p>
        <div className="mt-3">
          <Button
            type="button"
            variant="secondary"
            onClick={() => router.push("/practice")}
          >
            Open the practice bank
          </Button>
        </div>
      </Card>
    </Container>
  );
}
