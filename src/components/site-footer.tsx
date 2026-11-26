import Link from "next/link";

import { Container } from "@/components/ui/container";
import { LogoMark } from "@/components/ui/logo";

export function SiteFooter() {
  return (
    <footer className="mt-auto border-t border-border">
      <Container className="flex flex-col gap-4 py-8 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2.5">
          <LogoMark className="size-6 rounded-md" />
          <p className="text-xs leading-5 text-muted">
            Sage — a CSC 333 research prototype, LASU.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-muted">
          <p>No names, emails or matric numbers are stored.</p>
          {process.env.NODE_ENV !== "production" ? (
            <Link
              href="/styleguide"
              className="font-medium text-accent underline-offset-4 hover:underline"
            >
              Design system
            </Link>
          ) : null}
        </div>
      </Container>
    </footer>
  );
}
