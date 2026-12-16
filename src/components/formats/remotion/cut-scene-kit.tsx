"use client";

import React from "react";
import { map, range, round } from "lodash-es";
import { fracText, frac } from "@/components/formats/labs/cut-frac";

export interface CutSceneProps {
  frame: number;
  t: Record<string, string>;
}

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
  x: number;
  /** Screen y of the window's bottom value `lo` and top value `hi`. */
  yLo: number;
  yHi: number;
  lo: number;
  hi: number;
  /** Notches every 1/d; a label on every `every`-th one (in lowest terms, or as k/d when `keep`). */
  d: number;
  every: number;
  keep?: boolean;
  /** Water level (a number in the window's units) or null for a dry post. */
  level: number | null;
  /** Labels to the left (default) or right of the post. */
  side?: -1 | 1;
}

/** Screen y of a value on a post. */
export const postY = (s: PostSpec, v: number) => round(s.yLo + ((v - s.lo) / (s.hi - s.lo)) * (s.yHi - s.yLo), 2);

/** A gauge post with its notches; the water stands to `level`, and every notch under it glows. */
export function PostSvg(s: PostSpec) {
  const side = s.side ?? -1;
  const ks = range(Math.ceil(s.lo * s.d), Math.floor(s.hi * s.d) + 1);
  const wy = s.level === null ? null : postY(s, Math.max(s.lo - 0.05, Math.min(s.hi + 0.05, s.level)));
  return (
    <g>
      {wy !== null && <rect x={s.x - 70} y={wy} width={140} height={Math.max(0, s.yLo + 14 - wy)} fill={HUE.water} opacity={0.35} />}
      <rect x={s.x - 9} y={s.yHi - 16} width={18} height={s.yLo - s.yHi + 32} rx={3} fill={HUE.face} stroke={HUE.wood} strokeWidth={3} />
      {map(ks, (k) => {
        const v = k / s.d;
        const y = postY(s, v);
        const wet = s.level !== null && v < s.level;
        const label = k % s.every === 0;
        return (
          <g key={k}>
            <line x1={s.x - 8} y1={y} x2={s.x + (label ? 8 : 0)} y2={y} stroke={wet ? "#1F7F78" : "#2B2118"} strokeWidth={label ? 2.4 : 1.4} />
            {label && (
              <text x={s.x + side * 16} y={y + 5} textAnchor={side < 0 ? "end" : "start"} fontSize={14} fontWeight="bold" fill={wet ? HUE.wet : HUE.ink}>
                {s.keep && k % s.d !== 0 ? `${k}/${s.d}` : fracText(frac(k, s.d))}
              </text>
            )}
          </g>
        );
      })}
      {wy !== null && <path d={`M${s.x - 70} ${wy} q17.5 -4 35 0 t35 0 t35 0 t35 0`} fill="none" stroke={HUE.wet} strokeWidth={2.5} />}
    </g>
  );
}

/** A ribbon tied round the post at a flood's height y, its name at height `ly` (default y) with a leader line. */
export function FloodRibbon({ x, y, ly, text, tone, opacity = 1 }: { x: number; y: number; ly?: number; text: string; tone: string; opacity?: number }) {
  const at = ly ?? y;
  return (
    <g opacity={round(opacity, 2)}>
      <rect x={x - 14} y={y - 3} width={28} height={6} rx={2} fill={tone} />
      <path d={`M${x + 14} ${y} L${x + 40} ${y} L${x + 60} ${at}`} fill="none" stroke={tone} strokeWidth={1.5} strokeDasharray="4 3" />
      <text x={x + 66} y={at + 5} fontSize={14} fontWeight="bold" fill={tone}>{text}</text>
    </g>
  );
}
