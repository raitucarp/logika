"use client";

import React from "react";
import { map, range, round } from "lodash-es";
import { teaHex } from "@/components/formats/labs/rat-tea";
import type { KerinciPair } from "@/components/assembly3d/sculpt-kerinci-example";

export interface RatSceneProps {
  frame: number;
  t: Record<string, string>;
}

export const RAT_VIEW = "0 0 880 330";

export const HUE = {
  night: "#191A10",
  ink: "#F4EEDC",
  muted: "rgba(244,238,220,0.55)",
  faint: "rgba(244,238,220,0.14)",
  leaf: "#7FB45A",
  water: "#7EC3D6",
  gold: "#EBC163",
  teal: "#49B6C6",
  warn: "#F06449",
};

/** A tea glass seen from the side, filled to `fill` (0 … 1) with the colour of blend p. */
export function GlassSvg({ x, y, p, fill = 1, scale = 1 }: { x: number; y: number; p: KerinciPair; fill?: number; scale?: number }) {
  const w = 44 * scale;
  const h = 70 * scale;
  const level = round(h * 0.82 * Math.max(0, Math.min(1, fill)), 2);
  return (
    <g>
      <ellipse cx={x} cy={y + 3} rx={w * 0.75} ry={6 * scale} fill={HUE.faint} />
      <path d={`M${x - w / 2} ${y - h} L${x + w / 2} ${y - h} L${x + w * 0.42} ${y} L${x - w * 0.42} ${y} Z`} fill="rgba(244,238,220,0.08)" stroke={HUE.muted} strokeWidth="2" />
      {level > 0 && (
        <path
          d={`M${round(x - w * 0.42 - (w * 0.08 * level) / h, 2)} ${round(y - level, 2)} L${round(x + w * 0.42 + (w * 0.08 * level) / h, 2)} ${round(y - level, 2)} L${x + w * 0.4} ${y - 2} L${x - w * 0.4} ${y - 2} Z`}
          fill={teaHex(p)}
        />
      )}
    </g>
  );
}

/** A row of n tea-leaf measures (green leaves) or water measures (blue drops) centred at x, popping in by `show`. */
export function MeasureRow({ x, y, n, kind, show = 1 }: { x: number; y: number; n: number; kind: "leaf" | "water"; show?: number }) {
  const gap = 26;
  const x0 = x - ((n - 1) * gap) / 2;
  return (
    <g>
      {map(range(n), (i) => {
        const s = round(Math.max(0, Math.min(1, show * n - i)), 2);
        if (s <= 0) return null;
        const cx = x0 + i * gap;
        return kind === "leaf" ? (
          <path key={i} transform={`translate(${cx} ${y}) scale(${s})`} d="M0 -11 C9 -6 9 6 0 11 C-9 6 -9 -6 0 -11 Z M0 -9 L0 9" fill={HUE.leaf} stroke="#3E6B2A" strokeWidth="1.5" />
        ) : (
          <path key={i} transform={`translate(${cx} ${y}) scale(${s})`} d="M0 -12 C6 -3 9 2 9 5 C9 10 5 12 0 12 C-5 12 -9 10 -9 5 C-9 2 -6 -3 0 -12 Z" fill={HUE.water} />
        );
      })}
    </g>
  );
}

/** A centred line of text. */
export function Line({ x, y, text, color = HUE.ink, size = 17, opacity = 1, anchor = "middle" }: { x: number; y: number; text: string; color?: string; size?: number; opacity?: number; anchor?: "start" | "middle" | "end" }) {
  if (opacity <= 0) return null;
  return (
    <text x={x} y={y} textAnchor={anchor} fill={color} fontSize={size} fontWeight="bold" opacity={round(opacity, 2)}>{text}</text>
  );
}
