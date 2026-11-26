import Link from "next/link";

import { getCurrentProfile } from "@/lib/participant";

const NAV_LINKS = [
  { href: "/practice", label: "Practice" },
  { href: "/paste", label: "Check" },
  { href: "/drill", label: "Drill" },
  { href: "/progress", label: "Progress" },
] as const;

export async function SiteHeader() {
  const profile = await getCurrentProfile();

  return (
    <header className="sticky top-0 z-20 border-b border-border bg-background/85 backdrop-blur">
      <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-x-6 gap-y-2 px-4 py-3 sm:px-6">
        <Link
          href="/"
          className="flex items-center gap-2 text-base font-semibold tracking-tight"
        >
          <span
            aria-hidden
            className="grid size-7 place-items-center rounded-full bg-accent text-[13px] font-bold text-accent-contrast"
          >
            S
          </span>
          Sage
        </Link>

        <nav className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted">
          {profile ? (
            <>
              {NAV_LINKS.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className="transition-colors hover:text-foreground"
                >
                  {link.label}
                </Link>
              ))}
              <span className="hidden rounded-full border border-border bg-surface px-2.5 py-1 font-mono text-[11px] text-foreground sm:inline-flex">
                {profile.participantCode}
              </span>
            </>
          ) : (
            <>
              <Link
                href="/restore"
                className="transition-colors hover:text-foreground"
              >
                Restore
              </Link>
              <Link href="/consent" className="btn btn-primary btn-sm">
                Get started
              </Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
