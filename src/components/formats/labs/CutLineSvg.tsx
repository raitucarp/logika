"use client";

import React from "react";
import { ceil, filter, floor, flatMap, map, max, min, range, round, sortBy } from "lodash-es";
import type { Frac } from "./cut-frac";
import { approxReal } from "./cut-real";
import { spreadLabels } from "./cut-mark-labels";
import type { QSet } from "./cut-set";
import { useCutWidth } from "./use-cut-width";

export type CutTone = "water" | "gold" | "coral" | "slate";
export const TONE: Record<CutTone, string> = { water: "#2a9d8f", gold: "#d49a1f", coral: "#e0603f", slate: "#1f4f6b" };

export interface CutRow {
  name: string;
  /** Subscript after the name, e.g. ℝ in 1/2_ℝ. */
  sub?: string;
  set: QSet;
  tone: CutTone;
}

/** A labelled fraction on one row. */
export interface CutMark {
  row: number;
  at: Frac;
  text: string;
  tone: CutTone;
}

const NAME_W = 64;
const ROW_H = 60;
const TOP = 6;
const AXIS_H = 30;
const BAR = 10;
/** Label baselines above the row line: on its mark, and lifted (with a leader) when moved aside for a neighbour. */
const LABEL_Y = { near: 21, lifted: 30 };

/** The window of the line: one whole unit beyond every finite end and mark, at least four units wide. */
function windowOf(rows: CutRow[], marks: CutMark[]) {
  const ends = flatMap(rows, (r) => flatMap(r.set, (iv) => flatMap([iv.lo, iv.hi], (e) => (e ? [approxReal(e.at)] : []))));
  const all = [...ends, ...map(marks, (m) => m.at.p / m.at.q)];
  const lo = floor(min(all) ?? 0) - 1;
  const hi = Math.max(ceil(max(all) ?? 0) + 1, lo + 4);
  return { lo, hi };
}

/** Sets of fractions as bars on a number line, one row each: hollow dots for ends left out, arrows for endless ends. */
export function CutLineSvg({ rows, marks }: { rows: CutRow[]; marks: CutMark[] }) {
  const { ref, width } = useCutWidth<HTMLDivElement>(560);
  const w = Math.max(300, width);
  const { lo, hi } = windowOf(rows, marks);
  const x0 = NAME_W + 12;
  const x1 = w - 16;
  const X = (v: number) => round(x0 + ((Math.min(hi + 0.3, Math.max(lo - 0.3, v)) - lo) / (hi - lo)) * (x1 - x0), 2);
  const H = TOP + rows.length * ROW_H + AXIS_H;
  const step = (x1 - x0) / (hi - lo) >= 34 ? 1 : 2;
  const rowY = (i: number) => TOP + i * ROW_H + ROW_H - 16;
  const placed = flatMap(range(rows.length), (i) =>
    spreadLabels(map(sortBy(filter(marks, (m) => m.row === i), (m) => m.at.p / m.at.q), (m) => ({ ...m, x: X(m.at.p / m.at.q) })), 2, w - 2)
  );

  return (
    <div ref={ref}>
      <svg viewBox={`0 0 ${w} ${H}`} width={w} height={H} className="block h-auto w-full" role="img">
        {map(rows, (r, i) => (
          <g key={`row-${i}`}>
            <text x={8} y={rowY(i) + 5} fontSize={15} fontWeight="bold" fill={TONE[r.tone]}>
              {r.name}
              {r.sub && <tspan fontSize={11} dy={4}>{r.sub}</tspan>}
            </text>
            <line x1={x0} y1={rowY(i)} x2={x1} y2={rowY(i)} stroke="#8a7a66" strokeWidth={1} strokeDasharray="3 4" />
            {map(r.set, (iv, k) => {
              const a = iv.lo ? X(approxReal(iv.lo.at)) : x0;
              const b = iv.hi ? X(approxReal(iv.hi.at)) : x1;
              return (
                <g key={k}>
                  <rect x={a} y={rowY(i) - BAR / 2} width={Math.max(0, round(b - a, 2))} height={BAR} rx={4} fill={TONE[r.tone]} fillOpacity={0.75} />
                  {!iv.lo && <path d={`M${x0 - 8} ${rowY(i)} l9 -7 v14 z`} fill={TONE[r.tone]} />}
                  {!iv.hi && <path d={`M${x1 + 8} ${rowY(i)} l-9 -7 v14 z`} fill={TONE[r.tone]} />}
                  {map([iv.lo, iv.hi], (e, s) => e && (
                    <circle key={s} cx={s === 0 ? a : b} cy={rowY(i)} r={5.5} strokeWidth={2.2} stroke={TONE.slate} className={e.closed ? "" : "fill-[#f3ead8] dark:fill-[#22201a]"} fill={e.closed ? TONE.slate : undefined} />
                  ))}
                </g>
              );
            })}
          </g>
        ))}
        {map(placed, (m, k) => (
          <g key={`mark-${k}`}>
            <path d={`M${m.x} ${rowY(m.row) - 8} l-5 -8 h10 z`} fill={TONE[m.tone]} stroke="#3b2414" strokeWidth={0.8} />
            {m.lifted && <line x1={m.x} y1={rowY(m.row) - 17} x2={m.lx} y2={rowY(m.row) - LABEL_Y.lifted + 3} stroke={TONE[m.tone]} strokeWidth={1.2} />}
            <text x={m.lx} y={rowY(m.row) - (m.lifted ? LABEL_Y.lifted : LABEL_Y.near)} textAnchor="middle" fontSize={13} fontWeight="bold" fill={TONE[m.tone]} strokeWidth={4} paintOrder="stroke" className="stroke-[#f3ead8] dark:stroke-[#22201a]">
              {m.text}
            </text>
          </g>
        ))}
        <line x1={x0} y1={H - AXIS_H + 6} x2={x1} y2={H - AXIS_H + 6} stroke="#8a7a66" strokeWidth={1.2} />
        {map(range(lo, hi + 1, step), (v) => (
          <g key={`tick-${v}`}>
            <line x1={X(v)} y1={H - AXIS_H + 2} x2={X(v)} y2={H - AXIS_H + 10} stroke="#8a7a66" strokeWidth={1.2} />
            <text x={X(v)} y={H - 6} textAnchor="middle" fontSize={13} className="fill-ink-muted">{v < 0 ? `−${-v}` : String(v)}</text>
          </g>
        ))}
      </svg>
    </div>
  );
}
