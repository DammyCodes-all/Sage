import Link from "next/link";

import { Badge } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { Logo } from "@/components/ui/logo";
import { SiteNav } from "@/components/site-nav";
import { shortParticipantCode } from "@/lib/identity";
import { getCurrentProfile } from "@/lib/participant";

export async function SiteHeader() {
  const profile = await getCurrentProfile();

  return (
    <header className="sticky top-0 z-30 border-b border-border bg-background/90 backdrop-blur-md">
      <Container className="flex h-14 items-center justify-between gap-4">
        <Logo />

        <div className="hidden md:flex">{profile ? <SiteNav /> : null}</div>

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

      {profile ? (
        <div className="border-t border-border md:hidden">
          <Container className="overflow-x-auto py-1.5">
            <SiteNav />
          </Container>
        </div>
      ) : null}
    </header>
  );
}
