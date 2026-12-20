"use client";

import React from "react";
import { clamp, map, round } from "lodash-es";

export const PAD = { left: 64, right: 16, top: 28, bottom: 30 };

const INK = "var(--ink-secondary)";

export const r2 = (v: number) => round(v, 2);

/** A tick value written with enough places for the span shown, with a true minus sign. */
export function tickText(v: number, span: number, mark: string) {
  const places = clamp(Math.ceil(-Math.log10(Math.max(span, 1e-12))) + 1, 0, 9);
  const s = Math.abs(v).toFixed(places).replace(".", mark);
  return v < -0.5 * 10 ** -places ? `−${s}` : s;
}

export const CAU_CHART = {
  gridLine: { x1: PAD.left, stroke: INK, strokeOpacity: 0.15 },
  tickLabel: { x: PAD.left - 6, textAnchor: "end", dominantBaseline: "middle", fontSize: 12, fill: INK },
  zeroAxis: { x1: PAD.left, stroke: INK, strokeOpacity: 0.5 },
  epsilonBand: { fillOpacity: 0.2, strokeDasharray: "5 3" },
  probeColumn: { y: PAD.top - 6, fill: "#e2b23c", className: "cursor-pointer" },
  outside: { fillOpacity: 0.5 },
  termDot: { stroke: "#fff", strokeWidth: 1 },
  series: { pointerEvents: "none" },
  seriesLine: { fill: "none", strokeOpacity: 0.35, strokeWidth: 1.5 },
  pairMark: { pointerEvents: "none", stroke: "#c0392b", strokeWidth: 2, fill: "none" },
  pairDrop: { strokeDasharray: "4 3" },
  pairRing: { r: 9 },
  termNumber: { textAnchor: "middle", fontSize: 12, fill: INK },
  cutLine: { y1: PAD.top - 8, stroke: "#a8761c", strokeWidth: 2, strokeDasharray: "6 4", pointerEvents: "none" },
  ellLabel: { y: 13, textAnchor: "middle", fontSize: 13, fontWeight: "bold", fill: "var(--ink-primary)" },
  axisLabel: { textAnchor: "end", fontSize: 12, fontStyle: "italic", fill: INK },
} as const;

const BAND_LOOKS = {
  holds: { fill: "#2a9d8f", stroke: "#1f7f78" },
  breaks: { fill: "#e06a4f", stroke: "#c0392b" },
} as const;

interface EpsilonBandProps {
  readonly left: number;
  readonly right: number;
  readonly top: number;
  readonly bottom: number;
  readonly isOk: boolean;
}

/** The band every term beyond ℓ has to stay inside. */
export function EpsilonBand({ left, right, top, bottom, isOk }: EpsilonBandProps) {
  const look = isOk ? BAND_LOOKS.holds : BAND_LOOKS.breaks;
  const size = { width: r2(Math.max(0, right - left)), height: r2(Math.max(2, bottom - top)) };
  return <rect x={r2(left)} y={r2(top)} {...size} {...CAU_CHART.epsilonBand} {...look} />;
}

interface PairMarkProps {
  readonly pair: { m: number; vm: number; n: number; vn: number } | null;
  readonly last: number;
  readonly x: (n: number) => number;
  readonly y: (v: number) => number;
}

/** The two terms that break the band, joined by a dashed line. */
export function PairMark({ pair, last, x, y }: PairMarkProps) {
  return pair && pair.n <= last ? (
    <g {...CAU_CHART.pairMark}>
      <line x1={r2(x(pair.m))} y1={r2(y(pair.vm))} x2={r2(x(pair.n))} y2={r2(y(pair.vn))} {...CAU_CHART.pairDrop} />
      <circle cx={r2(x(pair.m))} cy={r2(y(pair.vm))} {...CAU_CHART.pairRing} />
      <circle cx={r2(x(pair.n))} cy={r2(y(pair.vn))} {...CAU_CHART.pairRing} />
    </g>
  ) : null;
}

interface SeriesLineProps {
  readonly values: number[];
  readonly yRaw: (v: number) => number;
  readonly height: number;
  readonly x: (n: number) => number;
  readonly y: (v: number) => number;
  readonly probe: number | null;
  readonly ell: number;
  readonly color: string;
}

/** One sequence: a faint line and a dot for every term. */
export function SeriesLine({ values, yRaw, height, x, y, probe, ell, color }: SeriesLineProps) {
  const termMarks = map(values, (v, n) => {
    const isOut = yRaw(v) < PAD.top - 0.5 || yRaw(v) > height - PAD.bottom + 0.5;
    const outPath = `M${r2(x(n) - 4)} ${r2(y(v))} L${r2(x(n) + 4)} ${r2(y(v))} L${r2(x(n))} ${r2(y(v) + (yRaw(v) < PAD.top ? -6 : 6))} Z`;
    const dotRadius = probe === n ? 6 : 4.5;
    const dotOpacity = n > ell ? 1 : 0.45;
    return isOut ? (
      <path key={n} d={outPath} fill={color} {...CAU_CHART.outside} />
    ) : (
      <circle key={n} cx={r2(x(n))} cy={r2(y(v))} r={dotRadius} fill={color} fillOpacity={dotOpacity} {...CAU_CHART.termDot} />
    );
  });
  const linePoints = map(values, (v, n) => `${r2(x(n))},${r2(y(v))}`).join(" ");
  return (
    <g {...CAU_CHART.series}>
      <polyline points={linePoints} {...CAU_CHART.seriesLine} stroke={color} />
      {termMarks}
    </g>
  );
}

interface AxisLineProps {
  readonly width: number;
  readonly y: (v: number) => number;
  readonly v: number;
  readonly span: number;
  readonly mark: string;
}

/** One grid line with its value beside it. */
export function AxisLine({ width, y, v, span, mark }: AxisLineProps) {
  return (
    <g>
      <line {...CAU_CHART.gridLine} x2={width - PAD.right} y1={r2(y(v))} y2={r2(y(v))} />
      <text {...CAU_CHART.tickLabel} y={r2(y(v))}>
        {tickText(v, span, mark)}
      </text>
    </g>
  );
}
