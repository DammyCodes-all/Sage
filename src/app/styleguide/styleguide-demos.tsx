"use client";

import { useState } from "react";

import { ConfidenceScale } from "@/components/ui/confidence-scale";

export function ConfidenceScaleDemo() {
  const [value, setValue] = useState<number | null>(3);

  return (
    <div className="max-w-md">
      <ConfidenceScale value={value} onChange={setValue} />
      <p className="mt-2 text-xs text-muted">
        Selected:{" "}
        <span className="font-mono text-foreground">{value ?? "none"}</span>
      </p>
    </div>
  );
}
