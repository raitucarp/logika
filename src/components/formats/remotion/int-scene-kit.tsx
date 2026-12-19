"use client";

import React from "react";
import { map, range, round } from "lodash-es";

export const INT_VIEW = "0 0 880 330";

export const HUE = {
  night: "#1A1712",
  ink: "#F6F0E4",
  muted: "rgba(246,240,228,0.55)",
  faint: "rgba(246,240,228,0.14)",
  in: "#5FA8D3",
  out: "#F06449",
  gold: "#EBC163",
  teal: "#49B6C6",
  wood: "#B98A52",
  paper: "#FBF6EA",
};

/** Colours of the class lines on the board, one per balance (cycled). */
export const LINE_HUES = ["#EBC163", "#5FA8D3", "#F06449", "#49B6C6", "#C79BE0", "#8FD18B", "#F2A65A"];

const CRATE_W = 34;
const CRATE_H = 16;

/** A column of `n` fish crates standing on y (bottom), blue for crates in, red for crates out; `s` grows them in. */
export function CrateColumn({ x, y, n, kind, s = 1 }: { readonly x: number; readonly y: number; readonly n: number; readonly kind: "in" | "out"; readonly s?: number }) {
  const shown = Math.round(n * Math.max(0, Math.min(1, s)));
  const fill = kind === "in" ? HUE.in : HUE.out;
  const crates = map(range(shown), (i) => (
    <g key={i}>
      <rect x={x - CRATE_W / 2} y={y - (i + 1) * (CRATE_H + 2)} width={CRATE_W} height={CRATE_H} rx={3} fill={fill} />
      <rect x={x - CRATE_W / 2 + 4} y={y - (i + 1) * (CRATE_H + 2) + 3} width={CRATE_W - 8} height={3} rx={1.5} fill="rgba(255,255,255,0.55)" />
    </g>
  ));
  return (
    <g>
      <line x1={x - 24} y1={y + 1} x2={x + 24} y2={y + 1} stroke={HUE.muted} strokeWidth="2" />
      {crates}
    </g>
  );
}

/** A paper slip with ⟨masuk, keluar⟩ written on it. */
export function SlipSvg({ x, y, text, opacity = 1, isGlowing = false }: { readonly x: number; readonly y: number; readonly text: string; readonly opacity?: number; readonly isGlowing?: boolean }) {
  const slipStroke = isGlowing ? HUE.gold : "none";
  return (
    <g opacity={round(opacity, 2)}>
      <rect x={x - 46} y={y - 17} width={92} height={34} rx={6} fill={HUE.paper} stroke={slipStroke} strokeWidth="3" />
      <text x={x} y={y + 7} textAnchor="middle" fontSize="19" fontWeight="bold" fill={HUE.night}>{text}</text>
    </g>
  );
}

/** One of Mbah Sumi's balance boxes: an open wooden box with its name painted on the front. */
export function BoxSvg({ x, y, label, glow = 0 }: { readonly x: number; readonly y: number; readonly label: string; readonly glow?: number }) {
  const glowFrame = glow > 0 ? <rect x={x - 66} y={y - 36} width={132} height={78} rx={12} fill="none" stroke={HUE.gold} strokeWidth="3" opacity={round(glow, 2)} /> : null;
  return (
    <g>
      {glowFrame}
      <path d={`M${x - 58} ${y - 24} L${x + 58} ${y - 24} L${x + 52} ${y + 34} L${x - 52} ${y + 34} Z`} fill={HUE.wood} />
      <rect x={x - 46} y={y - 2} width={92} height={24} rx={4} fill={HUE.night} opacity={0.75} />
      <text x={x} y={y + 16} textAnchor="middle" fontSize="17" fontWeight="bold" fill={HUE.gold}>{label}</text>
    </g>
  );
}

/** A plain text line, faded in by `opacity`. */
export function Line({ x, y, text, size = 17, color = HUE.ink, anchor = "middle", opacity = 1 }: { readonly x: number; readonly y: number; readonly text: string; readonly size?: number; readonly color?: string; readonly anchor?: "start" | "middle" | "end"; readonly opacity?: number }) {
  if (opacity <= 0) return null;
  return <text x={x} y={y} textAnchor={anchor} fontSize={size} fontWeight="bold" fill={color} opacity={round(opacity, 2)}>{text}</text>;
}
