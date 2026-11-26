import type { Metadata } from "next";

import { ComingSoon } from "@/components/coming-soon";
import { requireProfile } from "@/lib/participant";

export const metadata: Metadata = {
  title: "Progress",
};

export default async function ProgressPage() {
  await requireProfile();

  return (
    <ComingSoon phase="Phase 4 · Progress" title="Your weak concepts">
      <p>
        This page will show accuracy per concept, your confidence gap over
        attempts, and the questions you keep missing. Only you can see it —
        every query checks your participant code first.
      </p>
      <p>
        Charts come with Recharts; if time runs short, a plain table ships
        instead.
      </p>
    </ComingSoon>
  );
}
