"use client";

import React from "react";
import { map, range, round } from "lodash-es";
import { grow } from "./prop-scene-kit";
import { CAU_VIEW, HUE, PlotFrame, Tag } from "./cau-scene-kit";
import { term } from "@/components/formats/labs/cau-seq";
import { toNum } from "@/components/formats/labs/cau-rat";
import { FULL_SIZE, type ActProps } from "./stage-kit";

const LAST = 6;
const P = { x0: 70, x1: 520, y0: 60, y1: 250, lo: 0.95, hi: 2.1 };
const BARS = { x0: 600, x1: 840, y1: 250, h: 170 };
const appear = (n: number) => 8 + n * 9;
const CLASS_AT = 80;
const xOf = (n: number) => P.x0 + (n * (P.x1 - P.x0)) / LAST;
const yOf = (v: number) => P.y1 - ((Math.min(v, P.hi) - P.lo) / (P.hi - P.lo)) * (P.y1 - P.y0);

/** The three tunings of the running example: Bapa Lodo f from below, Ita k from above, Om Dami g starting at 7. */
const SERIES = [
  { key: "f", seq: { kind: "decimals" as const }, color: HUE.gold, name: "lodoName", dy: 0 },
  { key: "k", seq: { kind: "decimalsAbove" as const }, color: HUE.teal, name: "itaName", dy: 0 },
  { key: "g", seq: { kind: "decimalsShifted" as const, value: { p: 7, q: 1 } }, color: HUE.coral, name: "damiName", dy: 9 },
];

/**
 * Babak 2: Bapa Lodo tunes 1; 1,4; 1,41; … from below, Ita 2; 1,5; 1,42; … from above, Om Dami 7; 1,4; 1,41; ….
 * The bars on the right are Ita's lead over Bapa Lodo, exactly 1/10ⁿ: it tends to 0, so the tunings are the same
 * note, f ≎ k ≎ g, and all three belong to one class, one real number.
 */
export function SameScene({ frame, t }: ActProps) {
  const cls = grow(frame, CLASS_AT, CLASS_AT + 10);
  const seriesRows = map(SERIES, ({ seq, key, dy, color, name }, i) => {
    const terms = map(range(0, LAST + 1), (n) => {
      const v = toNum(term(seq, n));
      const on = grow(frame, appear(n), appear(n) + 4);
      const isOffscreen = v > P.hi;
      const dotRadius = key === "g" ? 4 : 6;
      const termMark = isOffscreen
        ? <path d={`M${round(xOf(n) + dy - 7, 2)} ${P.y0 + 6} L${round(xOf(n) + dy + 7, 2)} ${P.y0 + 6} L${round(xOf(n) + dy, 2)} ${P.y0 - 6} Z`} fill={color} />
        : <circle cx={round(xOf(n) + dy, 2)} cy={round(yOf(v), 2)} r={dotRadius} fill={color} />;
      const overflowTag = isOffscreen ? <Tag x={xOf(n) + dy + 18} y={P.y0 + 2} text={String(v)} size={14} color={color} anchor="start" /> : null;
      return (
        <g key={n} opacity={round(on, 2)}>
          {termMark}
          {overflowTag}
        </g>
      );
    });
    return (
      <g key={key}>
        <Tag x={P.x0 + 10 + i * 150} y={22} text={t[name] ?? ""} size={15} color={color} anchor="start" />
        {terms}
      </g>
    );
  });
  const gapBars = map(range(0, LAST + 1), (n) => {
    const w = (BARS.x1 - BARS.x0) / (LAST + 1);
    const x = BARS.x0 + n * w + w * 0.2;
    const h = BARS.h * 10 ** -n * grow(frame, appear(n), appear(n) + 6);
    return (
      <g key={n}>
        <rect x={round(x, 2)} y={round(BARS.y1 - h, 2)} width={round(w * 0.6, 2)} height={round(Math.max(h, 0.5), 2)} fill={HUE.teal} fillOpacity={0.8} />
        <text x={round(x + w * 0.3, 2)} y={BARS.y1 + 22} textAnchor="middle" fontSize={14} fill={HUE.muted}>{n}</text>
      </g>
    );
  });
  return (
    <svg viewBox={CAU_VIEW} style={FULL_SIZE}>
      <PlotFrame x0={P.x0} x1={P.x1} y0={P.y0} y1={P.y1} last={LAST} />
      <line x1={P.x0 - 14} x2={P.x1 + 14} y1={round(yOf(Math.SQRT2), 2)} y2={round(yOf(Math.SQRT2), 2)} stroke={HUE.gold} strokeOpacity={0.45} strokeDasharray="3 5" />
      {seriesRows}

      <Tag x={(BARS.x0 + BARS.x1) / 2} y={52} text={t.diffTitle ?? ""} size={15} color={HUE.teal} />
      <line x1={BARS.x0 - 8} x2={BARS.x1 + 8} y1={BARS.y1} y2={BARS.y1} stroke={HUE.muted} />
      {gapBars}

      <g opacity={round(cls, 2)}>
        <rect x={P.x0 - 4} y={4} width={P.x0 + 2 * 150 + 130} height={36} rx={18} fill="none" stroke={HUE.gold} strokeWidth={2} />
        <Tag x={440} y={306} text={t.classLine ?? ""} size={18} color={HUE.gold} />
      </g>
    </svg>
  );
}
