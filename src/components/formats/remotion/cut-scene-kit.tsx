"use client";

import React from "react";
import { map, range, round } from "lodash-es";
import { fracText, frac } from "@/components/formats/labs/cut-frac";

export const CUT_VIEW = "0 0 880 330";

export const HUE = {
  night: "#13191B",
  ink: "#F3EEE2",
  muted: "rgba(243,238,226,0.55)",
  faint: "rgba(243,238,226,0.14)",
  wood: "#8A6440",
  face: "#F6EFDF",
  water: "#4F9FB0",
  wet: "#5FD0BE",
  gold: "#EBC163",
  coral: "#F06449",
};

export interface PostSpec {
  readonly x: number;
  /** Screen y of the window's bottom value `lo` and top value `hi`. */
  readonly yLo: number;
  readonly yHi: number;
  readonly lo: number;
  readonly hi: number;
  /** Notches every 1/d; a label on every `every`-th one (in lowest terms, or as k/d when `keep`). */
  readonly d: number;
  readonly every: number;
  readonly isUnreduced?: boolean;
  /** Water level (a number in the window's units) or null for a dry post. */
  readonly level: number | null;
  /** Labels to the left (default) or right of the post. */
  readonly side?: -1 | 1;
}

/** Screen y of a value on a post. */
export const postY = ({ yLo, lo, hi, yHi }: PostSpec, v: number) => round(yLo + ((v - lo) / (hi - lo)) * (yHi - yLo), 2);

const FLOOD_WATER = {
  body: { width: 140, fill: HUE.water, opacity: 0.35 },
  surface: { fill: "none", stroke: HUE.wet, strokeWidth: 2.5 },
} as const;

/** The water round a post, from its surface at `surfaceY` down past the post's foot. */
function FloodWaterBody({ x, surfaceY, footY }: { readonly x: number; readonly surfaceY: number; readonly footY: number }) {
  const body = { x: x - 70, y: surfaceY, height: Math.max(0, footY + 14 - surfaceY) };
  return <rect {...body} {...FLOOD_WATER.body} />;
}

/** The rippled surface line, drawn over the post's notches. */
function FloodWaterSurface({ x, surfaceY }: { readonly x: number; readonly surfaceY: number }) {
  const ripplePath = `M${x - 70} ${surfaceY} q17.5 -4 35 0 t35 0 t35 0 t35 0`;
  return <path d={ripplePath} {...FLOOD_WATER.surface} />;
}

const POST_SVG = {
  tickText: { fontSize: 14, fontWeight: "bold" },
  post: { width: 18, rx: 3, fill: HUE.face, stroke: HUE.wood, strokeWidth: 3 },
} as const;

/** A gauge post with its notches; the water stands to `level`, and every notch under it glows. */
export function PostSvg(s: PostSpec) {
  const side = s.side ?? -1;
  const ks = range(Math.ceil(s.lo * s.d), Math.floor(s.hi * s.d) + 1);
  const wy = s.level === null ? null : postY(s, Math.max(s.lo - 0.05, Math.min(s.hi + 0.05, s.level)));
  const waterBody = wy !== null ? <FloodWaterBody x={s.x} surfaceY={wy} footY={s.yLo} /> : null;
  const gradations = map(ks, (k) => {
    const v = k / s.d;
    const y = postY(s, v);
    const isWet = s.level !== null && v < s.level;
    const isLabelled = k % s.every === 0;
    const tickEnd = s.x + (isLabelled ? 8 : 0);
    const tickStroke = isWet ? "#1F7F78" : "#2B2118";
    const tickWidth = isLabelled ? 2.4 : 1.4;
    const labelAnchor = side < 0 ? "end" : "start";
    const labelFill = isWet ? HUE.wet : HUE.ink;
    const labelText = s.isUnreduced && k % s.d !== 0 ? `${k}/${s.d}` : fracText(frac(k, s.d));
    const tickText = { x: s.x + side * 16, y: y + 5 };
    const tickLabel = isLabelled ? (
      <text {...tickText} textAnchor={labelAnchor} {...POST_SVG.tickText} fill={labelFill}>
        {labelText}
      </text>
    ) : null;
    const notchX1 = s.x - 8;
    return (
      <g key={k}>
        <line x1={notchX1} y1={y} x2={tickEnd} y2={y} stroke={tickStroke} strokeWidth={tickWidth} />
        {tickLabel}
      </g>
    );
  });
  const waterLine = wy !== null ? <FloodWaterSurface x={s.x} surfaceY={wy} /> : null;
  const post = { x: s.x - 9, y: s.yHi - 16, height: s.yLo - s.yHi + 32 };
  return (
    <g>
      {waterBody}
      <rect {...post} {...POST_SVG.post} />
      {gradations}
      {waterLine}
    </g>
  );
}

const FLOOD_RIBBON = {
  band: { width: 28, height: 6, rx: 2 },
  leader: { fill: "none", strokeWidth: 1.5, strokeDasharray: "4 3" },
  ribbonName: { fontSize: 14, fontWeight: "bold" },
} as const;

/** A ribbon tied round the post at a flood's height y, its name at height `ly` (default y) with a leader line. */
export function FloodRibbon({
  x,
  y,
  ly,
  text,
  tone,
  opacity = 1,
}: {
  readonly x: number;
  readonly y: number;
  readonly ly?: number;
  readonly text: string;
  readonly tone: string;
  readonly opacity?: number;
}) {
  const at = ly ?? y;
  const ribbonOpacity = round(opacity, 2);
  const band = { x: x - 14, y: y - 3 };
  const leaderPath = `M${x + 14} ${y} L${x + 40} ${y} L${x + 60} ${at}`;
  const ribbonName = { x: x + 66, y: at + 5 };
  return (
    <g opacity={ribbonOpacity}>
      <rect {...band} {...FLOOD_RIBBON.band} fill={tone} />
      <path d={leaderPath} {...FLOOD_RIBBON.leader} stroke={tone} />
      <text {...ribbonName} {...FLOOD_RIBBON.ribbonName} fill={tone}>
        {text}
      </text>
    </g>
  );
}
