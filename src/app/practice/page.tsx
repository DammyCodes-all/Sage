import type { Metadata } from "next";

import { ComingSoon } from "@/components/coming-soon";
import { requireProfile } from "@/lib/participant";

export const metadata: Metadata = {
  title: "Practice",
};

export default async function PracticePage() {
  await requireProfile();

  return (
    <ComingSoon
      phase="Phase 1 · Quiz core"
      title="The practice bank"
      description="One question at a time, a certainty rating before every reveal, then a score and confidence gap at the end."
    >
      <p>
        This is where the ten research items and the JavaScript set will run.
        The bank is being converted into a seed file now.
      </p>
      <p>
        Once it is in, this page becomes the first fully working learner path.
      </p>
    </ComingSoon>
  );
}
