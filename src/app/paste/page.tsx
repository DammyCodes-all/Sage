import type { Metadata } from "next";

import { ComingSoon } from "@/components/coming-soon";
import { requireProfile } from "@/lib/participant";

export const metadata: Metadata = {
  title: "Check and trace",
};

export default async function PastePage() {
  await requireProfile();

  return (
    <ComingSoon
      phase="Phase 2 · Generate"
      title="Paste code and check it"
      description="Pick Python, JavaScript/TypeScript or Other, paste up to about 60 lines, and choose Check or Trace."
    >
      <p>
        Python and JavaScript answers will be verified by running the code in a
        Web Worker. Other languages are accepted and clearly marked unverified.
      </p>
      <p>
        The generate route, Pyodide worker and JavaScript runner come after the
        practice bank works end to end.
      </p>
    </ComingSoon>
  );
}
