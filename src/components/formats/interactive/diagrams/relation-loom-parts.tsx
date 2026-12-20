import React from "react";
import { INK, NO_OUTLINE } from "./inks";

export type Point = readonly [number, number];
const PEG = {
  post: { stroke: INK.soft, strokeWidth: "2.2" },
  cap: { r: 2.6, stroke: NO_OUTLINE },
} as const;

interface PegProps {
  readonly at: Point;
  readonly cap?: string;
}

/** P: red threads of the morning boats; Q: black threads of the evening boats. */

/** A peg seen from the front: a short post with a round cap. */
export function Peg({ at: [x, y], cap = INK.gold }: PegProps) {
  const postPath = `M${x} ${y} V${y - 10}`;
  const capCenterY = y - 12;
  return (
    <g>
      <path d={postPath} {...PEG.post} />
      <circle cx={x} cy={capCenterY} {...PEG.cap} fill={cap} />
    </g>
  );
}

const ROPE = {
  arrowhead: { strokeLinejoin: "round" },
  strand: { strokeWidth: "1.8", fill: "none" },
} as const;

interface RopeProps {
  readonly from: Point;
  readonly to: Point;
  readonly color: string;
  readonly bend?: number;
  readonly isDashed?: boolean;
}

/** A curved rope from p to q with an arrow-head at q; `bend` lifts the curve. */
export function Rope({ from, to, color, bend = 10, isDashed = false }: RopeProps) {
  const [controlX, my] = [(from[0] + to[0]) / 2, Math.min(from[1], to[1]) - bend];
  const deltaX = to[0] - controlX;
  const deltaY = to[1] - my;
  const length = Math.hypot(deltaX, deltaY) || 1;
  const [unitX, unitY] = [deltaX / length, deltaY / length];
  const head = `M${to[0] - unitX * 4 - unitY * 2.4} ${to[1] - unitY * 4 + unitX * 2.4} L${to[0]} ${to[1]} L${to[0] - unitX * 4 + unitY * 2.4} ${to[1] - unitY * 4 - unitX * 2.4}`;
  const ropeDash = isDashed ? "3 2.5" : undefined;
  const arrowHead = !isDashed ? <path d={head} {...ROPE.arrowhead} /> : null;
  const curvePath = `M${from[0]} ${from[1]} Q${controlX} ${my} ${to[0]} ${to[1]}`;
  return (
    <g stroke={color} {...ROPE.strand} strokeDasharray={ropeDash}>
      <path d={curvePath} />
      {arrowHead}
    </g>
  );
}

export const ROW: Point[] = [
  [18, 64],
  [46, 64],
  [74, 64],
  [102, 64],
];
export const top = ([x, y]: Point): Point => [x, y - 14];
