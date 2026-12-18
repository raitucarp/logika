import React from "react";

export type Pt = [number, number];
/** P: red threads of the morning boats; Q: black threads of the evening boats. */
export const RED = "var(--accent-primary)";
export const BLACK = "var(--ink-primary)";
export const GOLD = "var(--accent-gold)";
export const INK = "var(--ink-secondary)";

/** A peg seen from the front: a short post with a round cap. */
export function Peg({ at: [x, y], cap = GOLD }: { readonly at: Pt; readonly cap?: string }) {
  return (
    <g>
      <path d={`M${x} ${y} V${y - 10}`} stroke={INK} strokeWidth="2.2" />
      <circle cx={x} cy={y - 12} r={2.6} fill={cap} stroke="none" />
    </g>
  );
}

/** A curved rope from p to q with an arrow-head at q; `bend` lifts the curve. */
export function Rope({ p, q, color, bend = 10, isDashed = false }: { readonly p: Pt; readonly q: Pt; readonly color: string; readonly bend?: number; readonly isDashed?: boolean }) {
  const [mx, my] = [(p[0] + q[0]) / 2, Math.min(p[1], q[1]) - bend];
  const dx = q[0] - mx;
  const dy = q[1] - my;
  const len = Math.hypot(dx, dy) || 1;
  const [ux, uy] = [dx / len, dy / len];
  const head = `M${q[0] - ux * 4 - uy * 2.4} ${q[1] - uy * 4 + ux * 2.4} L${q[0]} ${q[1]} L${q[0] - ux * 4 + uy * 2.4} ${q[1] - uy * 4 - ux * 2.4}`;
  const ropeDash = isDashed ? "3 2.5" : undefined;
  const arrowHead = !isDashed ? <path d={head} strokeLinejoin="round" /> : null;
  return (
    <g stroke={color} strokeWidth="1.8" fill="none" strokeDasharray={ropeDash}>
      <path d={`M${p[0]} ${p[1]} Q${mx} ${my} ${q[0]} ${q[1]}`} />
      {arrowHead}
    </g>
  );
}

export const ROW: Pt[] = [[18, 64], [46, 64], [74, 64], [102, 64]];
export const top = ([x, y]: Pt): Pt => [x, y - 14];
