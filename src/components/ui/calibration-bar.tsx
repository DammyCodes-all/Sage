import { cn } from "@/lib/cn";

type CalibrationBarProps = {
  confidence: number;
  accuracy: number;
  confidenceLabel?: string;
  accuracyLabel?: string;
  confidenceValue?: string;
  accuracyValue?: string;
  className?: string;
};

export function CalibrationBar({
  confidence,
  accuracy,
  confidenceLabel = "How sure learners felt",
  accuracyLabel = "How well they scored",
  confidenceValue,
  accuracyValue,
  className,
}: CalibrationBarProps) {
  const gap = Math.round(confidence - accuracy);

  return (
    <div
      role="img"
      aria-label={`${confidenceLabel}: ${confidence}%. ${accuracyLabel}: ${accuracy}%. Gap: ${gap} percentage points.`}
      className={cn("min-w-0", className)}
    >
      <div className="space-y-4">
        <div>
          <div className="flex items-baseline justify-between gap-4">
            <span className="text-small font-medium text-foreground">
              {confidenceLabel}
            </span>
            <span className="font-mono text-small whitespace-nowrap text-warning">
              {confidenceValue ?? `${confidence}%`}
            </span>
          </div>
          <div className="mt-1.5 h-2.5 overflow-hidden rounded-full bg-surface-muted">
            <div
              className="calibration-fill h-full rounded-full bg-warning"
              style={{ width: `${confidence}%` }}
            />
          </div>
        </div>

        <div>
          <div className="flex items-baseline justify-between gap-4">
            <span className="text-small font-medium text-foreground">
              {accuracyLabel}
            </span>
            <span className="font-mono text-small whitespace-nowrap text-accent">
              {accuracyValue ?? `${accuracy}%`}
            </span>
          </div>
          <div className="mt-1.5 h-2.5 overflow-hidden rounded-full bg-surface-muted">
            <div
              className="calibration-fill h-full rounded-full bg-accent"
              style={{ width: `${accuracy}%`, animationDelay: "90ms" }}
            />
          </div>
        </div>
      </div>

      <div className="mt-4 flex items-center justify-between gap-4 border-t border-border pt-3">
        <span className="text-xs text-muted">The gap</span>
        <span className="font-mono text-xs font-semibold text-foreground">
          {gap > 0 ? "+" : ""}
          {gap} points
        </span>
      </div>

      <div className="mt-2 flex justify-between font-mono text-[10px] text-muted">
        <span>0</span>
        <span>25</span>
        <span>50</span>
        <span>75</span>
        <span>100</span>
      </div>
    </div>
  );
}
