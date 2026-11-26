import type { Metadata } from "next";

import { ComingSoon } from "@/components/coming-soon";
import { requireProfile } from "@/lib/participant";

export const metadata: Metadata = {
  title: "Drill",
};

export default async function DrillPage() {
  await requireProfile();

  return (
    <ComingSoon
      phase="Phase 4 · Drill"
      title="Practice what you miss"
      description="A practice set built from the concepts you miss most, starting with boundary conditions, initialization and recursion."
    >
      <p>
        Drill counts your misses per concept, then builds a set from the bank
        and previously verified questions for your three weakest concepts.
      </p>
      <p>
        It needs a few completed attempts before it has anything to work with.
      </p>
    </ComingSoon>
  );
}
