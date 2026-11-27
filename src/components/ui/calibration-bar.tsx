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
  confidenceLabel = "Your confidence",
  accuracyLabel = "Your score",
  confidenceValue,
  accuracyValue,
  className,
}: CalibrationBarProps) {
  return (
    <div
      role="img"
      aria-label={`${confidenceLabel}: ${confidence}%. ${accuracyLabel}: ${accuracy}%.`}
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
    </div>
  );
}
