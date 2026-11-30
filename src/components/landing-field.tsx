const LINE_Y = 168;

type Pt = [number, number];

/**
 * Teardrop loops on a flat line: narrow pinch at the base where the
 * line threads through, round belly up top, each sheared to lean a
 * little. Shear (not rotation) keeps the base points exactly on the
 * line with horizontal tangents, so every join is smooth by
 * construction. Six cubics per loop, no chords anywhere.
 */
const LOOP_SEGMENTS: Pt[][] = [
  [[-40, 0], [-38, -50], [-30, -80]],
  [[-22, -110], [5, -125], [30, -110]],
  [[55, -95], [50, -60], [25, -40]],
  [[5, -25], [-20, -20], [-45, -30]],
  [[-62, -37], [-60, -12], [-40, -4]],
  [[-10, 0], [40, 0], [60, 0]],
];

/** Per-loop character: middle one runs larger, leans vary. */
const LOOPS = [
  { cx: 300, k: 0.9, lean: 16 },
  { cx: 600, k: 1.18, lean: -20 },
  { cx: 900, k: 1.0, lean: 12 },
];

function place(pt: Pt, cx: number, cy: number, k: number, lean: number): Pt {
  const x = pt[0] * k;
  const y = pt[1] * k;
  return [cx + x + (lean * -y) / 125, cy + y];
}

function fmt(pt: Pt): string {
  return `${pt[0].toFixed(1)} ${pt[1].toFixed(1)}`;
}

function loopGeom(cx: number, cy: number, k: number, lean: number): Pt[] {
  const pts: Pt[] = [place([-60, 0], cx, cy, k, lean)];
  for (const seg of LOOP_SEGMENTS) {
    pts.push(place(seg[0], cx, cy, k, lean));
    pts.push(place(seg[1], cx, cy, k, lean));
    pts.push(place(seg[2], cx, cy, k, lean));
  }
  return pts;
}

function buildPath(): string {
  let d = `M 40 ${LINE_Y}`;
  let cursor = 40;
  for (const config of LOOPS) {
    const pts = loopGeom(config.cx, LINE_Y, config.k, config.lean);
    const start = pts[0];
    const end = pts[pts.length - 1];
    if (start[0] > cursor) d += ` L ${start[0].toFixed(1)} ${LINE_Y}`;

    d += ` L ${fmt(start)}`;
    d += ` ${LOOP_SEGMENTS.map((_, i) => {
      const b = i * 3 + 1;
      return `C ${fmt(pts[b])} ${fmt(pts[b + 1])} ${fmt(pts[b + 2])}`;
    }).join(" ")}`;

    cursor = end[0];
  }
  return d + ` L 1160 ${LINE_Y}`;
}

const D = buildPath();

/** Ink dots floating above the loops. */
const DOTS: { cx: number; cy: number; r: number }[] = [
  { cx: 212, cy: 96, r: 5 },
  { cx: 468, cy: 44, r: 4 },
  { cx: 742, cy: 60, r: 5 },
  { cx: 1002, cy: 84, r: 4 },
];

/** Small tick dashes scattered in the gaps between loops. */
const TICKS: { x1: number; y1: number; x2: number; y2: number }[] = [
  { x1: 120, y1: 120, x2: 146, y2: 114 },
  { x1: 420, y1: 124, x2: 446, y2: 118 },
  { x1: 735, y1: 128, x2: 761, y2: 122 },
  { x1: 1050, y1: 120, x2: 1076, y2: 114 },
];

function Decor() {
  return (
    <g>
      {DOTS.map((dot) => (
        <circle
          key={`${dot.cx}-${dot.cy}`}
          cx={dot.cx}
          cy={dot.cy}
          r={dot.r}
          className="spiral-ink"
        />
      ))}
      {TICKS.map((tick) => (
        <line
          key={`${tick.x1}-${tick.y1}`}
          x1={tick.x1}
          y1={tick.y1}
          x2={tick.x2}
          y2={tick.y2}
          className="spiral-tick"
          strokeWidth={7}
          strokeLinecap="round"
        />
      ))}
    </g>
  );
}

/**
 * Hero spiral: one static light-green stroke, three loop-the-loops on a
 * flat line, with ink dots and small ticks scattered around. No
 * animation, no scroll effects. Desktop shows all three loops; narrow
 * screens show just the middle loop on its own, centred with padding
 * and without the speckles, so it reads as one small mark instead of
 * debris.
 */
export function LandingField({ className }: { className?: string }) {
  return (
    <div aria-hidden="true" className={className}>
      <svg
        viewBox="0 0 1200 280"
        preserveAspectRatio="xMidYMid meet"
        focusable="false"
        className="hidden h-full w-full sm:block"
      >
        <path
          d={D}
          fill="none"
          strokeWidth={17}
          strokeLinecap="round"
          strokeLinejoin="round"
          className="spiral-stroke"
        />
        <Decor />
      </svg>
      <svg
        viewBox="480 5 220 190"
        preserveAspectRatio="xMidYMid meet"
        focusable="false"
        className="h-full w-full sm:hidden"
      >
        <path
          d={D}
          fill="none"
          strokeWidth={11}
          strokeLinecap="round"
          strokeLinejoin="round"
          className="spiral-stroke"
        />
      </svg>
    </div>
  );
}
