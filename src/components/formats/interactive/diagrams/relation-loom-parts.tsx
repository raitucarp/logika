import React from "react";
import { INK, NO_OUTLINE } from "./inks";

export type Pt = readonly [number, number];
const PEG = {
  post: { stroke: INK.soft, strokeWidth: "2.2" },
  cap: { r: 2.6, stroke: NO_OUTLINE },
} as const;

/** P: red threads of the morning boats; Q: black threads of the evening boats. */

/** A peg seen from the front: a short post with a round cap. */
export function Peg({ at: [x, y], cap = INK.gold }: { readonly at: Pt; readonly cap?: string }) {
  const postPath = `M${x} ${y} V${y - 10}`;
  const capCy = y - 12;
  return (
    <g>
      <path d={postPath} {...PEG.post} />
      <circle cx={x} cy={capCy} {...PEG.cap} fill={cap} />
    </g>
  );
}

const ROPE = {
  arrowhead: { strokeLinejoin: "round" },
  strand: { strokeWidth: "1.8", fill: "none" },
} as const;

/** A curved rope from p to q with an arrow-head at q; `bend` lifts the curve. */
export function Rope({
  p,
  q,
  color,
  bend = 10,
  isDashed = false,
}: {
  readonly p: Pt;
  readonly q: Pt;
  readonly color: string;
  readonly bend?: number;
  readonly isDashed?: boolean;
}) {
  const [mx, my] = [(p[0] + q[0]) / 2, Math.min(p[1], q[1]) - bend];
  const dx = q[0] - mx;
  const dy = q[1] - my;
  const len = Math.hypot(dx, dy) || 1;
  const [ux, uy] = [dx / len, dy / len];
  const head = `M${q[0] - ux * 4 - uy * 2.4} ${q[1] - uy * 4 + ux * 2.4} L${q[0]} ${q[1]} L${q[0] - ux * 4 + uy * 2.4} ${q[1] - uy * 4 - ux * 2.4}`;
  const ropeDash = isDashed ? "3 2.5" : undefined;
  const arrowHead = !isDashed ? <path d={head} {...ROPE.arrowhead} /> : null;
  const curvePath = `M${p[0]} ${p[1]} Q${mx} ${my} ${q[0]} ${q[1]}`;
  return (
    <g stroke={color} {...ROPE.strand} strokeDasharray={ropeDash}>
      <path d={curvePath} />
      {arrowHead}
    </g>
  );
}

export const ROW: Pt[] = [
  [18, 64],
  [46, 64],
  [74, 64],
  [102, 64],
];
export const top = ([x, y]: Pt): Pt => [x, y - 14];
