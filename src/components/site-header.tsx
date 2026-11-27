import Link from "next/link";

import { Badge } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { Logo } from "@/components/ui/logo";
import { shortParticipantCode } from "@/lib/identity";
import { getCurrentProfile } from "@/lib/participant";

/**
 * Slim utility bar: wordmark on the left, identity on the right. App
 * navigation lives in the sidebar (desktop) and bottom tab bar (mobile),
 * not here.
 */

export async function SiteHeader() {
  const profile = await getCurrentProfile();

  return (
    <header className="sticky top-0 z-30 border-b border-border bg-background/90 backdrop-blur-md">
      <Container className="flex h-14 items-center justify-between gap-4">
        <Logo />

        <div className="flex items-center gap-2">
          {profile ? (
            <Badge
              tone="neutral"
              title={profile.participantCode}
              className="max-w-[10.5rem] truncate font-mono text-[10px] tracking-[0.02em]"
            >
              {shortParticipantCode(profile.participantCode)}
            </Badge>
          ) : (
            <>
              <Link
                href="/restore"
                className="inline-flex h-11 items-center text-sm font-medium text-muted transition-colors hover:text-foreground"
              >
                Restore
              </Link>
              <ButtonLink href="/consent">Get started</ButtonLink>
            </>
          )}
        </div>
      </Container>
    </header>
  );
}
