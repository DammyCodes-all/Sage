import Link from "next/link";
import type { ReactNode } from "react";

type ComingSoonProps = {
  phase: string;
  title: string;
  children: ReactNode;
};

export function ComingSoon({ phase, title, children }: ComingSoonProps) {
  return (
    <section className="mx-auto max-w-2xl px-4 py-16 sm:px-6">
      <p className="text-xs font-semibold tracking-[0.2em] text-accent uppercase">
        {phase}
      </p>
      <h1 className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">
        {title}
      </h1>
      <div className="mt-4 space-y-3 leading-7 text-muted">{children}</div>
      <div className="mt-8">
        <Link href="/" className="btn btn-secondary">
          Back home
        </Link>
      </div>
    </section>
  );
}
