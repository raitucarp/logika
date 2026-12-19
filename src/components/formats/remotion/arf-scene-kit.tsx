"use client";

import React from "react";
import { map, range, round } from "lodash-es";
import { HUE } from "./int-scene-kit";

export { HUE, INT_VIEW as ARF_VIEW } from "./int-scene-kit";

/** Colours of the Musi: the brown-green river, Ulu's red roof, Ilir's green roof, bamboo and Ilir's timber logs. */
export const MUSI = {
  river: "#5d7a6c",
  riverDeep: "#3e574c",
  ulu: "#D9654A",
  ilir: "#49B6A0",
  bamboo: "#D8C27A",
  log: "#A8743F",
  deck: "#B98A52",
};

/** A gently waving river surface across the scene at height y. */
export function River({ y, frame, width = 880 }: { readonly y: number; readonly frame: number; readonly width?: number }) {
  const wave = map(range(0, width + 40, 40), (x) => `${x},${round(y + Math.sin(x / 50 + frame / 9) * 3, 2)}`);
  return (
    <g>
      <polygon points={`0,330 ${wave.join(" ")} ${width},330`} fill={MUSI.river} opacity={0.85} />
      <polyline points={wave.join(" ")} fill="none" stroke="rgba(246,240,228,0.35)" strokeWidth="2" />
    </g>
  );
}

/**
 * A raft house seen from the side, floating with its deck at y: a bamboo bundle base for Ulu, squared timber logs for Ilir,
 * the same deck and the same little house above, its roof in the builder's colour.
 */
export function RaftSvg({ x, y, who, glow = 0 }: { readonly x: number; readonly y: number; readonly who: "ulu" | "ilir"; readonly glow?: number }) {
  const roof = who === "ulu" ? MUSI.ulu : MUSI.ilir;
  const base =
    who === "ulu"
      ? map(range(5), (i) => <circle key={i} cx={x - 64 + i * 32} cy={y + 10} r={10} fill={MUSI.bamboo} stroke="#7A5A32" strokeWidth="2" />)
      : map(range(5), (i) => <rect key={i} x={x - 77 + i * 32} y={y + 1} width={26} height={22} rx={2} fill={MUSI.log} stroke="#6B4423" strokeWidth={2} />);
  const glowFrame = glow > 0 ? <rect x={x - 92} y={y - 84} width={184} height={116} rx={16} fill="none" stroke={HUE.gold} strokeWidth="3" opacity={round(glow, 2)} /> : null;
  return (
    <g>
      {glowFrame}
      {base}
      <rect x={x - 80} y={y - 4} width={160} height={8} rx={2} fill={MUSI.deck} />
      <rect x={x - 40} y={y - 50} width={80} height={46} fill="#F2E2C0" />
      <rect x={x + 8} y={y - 30} width={16} height={26} fill={MUSI.deck} />
      <path d={`M${x - 50} ${y - 50} L${x} ${y - 78} L${x + 50} ${y - 50} Z`} fill={roof} />
    </g>
  );
}

/** A rounded card with a line of text, for a set, a number or a verdict. */
export function Card({ x, y, w, text, color = HUE.ink, border = "rgba(246,240,228,0.25)", size = 17, opacity = 1 }: {
  readonly x: number; readonly y: number; readonly w: number; readonly text: string; readonly color?: string; readonly border?: string; readonly size?: number; readonly opacity?: number;
}) {
  if (opacity <= 0) return null;
  return (
    <g opacity={round(opacity, 2)}>
      <rect x={x - w / 2} y={y - 20} width={w} height={40} rx={10} fill="rgba(246,240,228,0.06)" stroke={border} strokeWidth="2" />
      <text x={x} y={y + 6} textAnchor="middle" fontSize={size} fontWeight="bold" fill={color}>{subSpans(text)}</text>
    </g>
  );
}

/** Text whose `_ℤ`, `_ℚ`, `_ℝ`, `_∼`, `_∽` marks are drawn as subscripts, e.g. "7_ℤ" or "[0, 0]_∼". */
export function subSpans(text: string) {
  return map(text.split(/(_[ℤℚℝ∼∽])/u), (part, i) =>
    part.startsWith("_") ? <tspan key={i} baselineShift="sub" fontSize="68%">{part.slice(1)}</tspan> : <tspan key={i}>{part}</tspan>
  );
}

/** A plain text line with subscripts, faded in by `opacity`. */
export function Line({ x, y, text, size = 17, color = HUE.ink, anchor = "middle", opacity = 1 }: {
  readonly x: number; readonly y: number; readonly text: string; readonly size?: number; readonly color?: string; readonly anchor?: "start" | "middle" | "end"; readonly opacity?: number;
}) {
  if (opacity <= 0) return null;
  return <text x={x} y={y} textAnchor={anchor} fontSize={size} fontWeight="bold" fill={color} opacity={round(opacity, 2)}>{subSpans(text)}</text>;
}
