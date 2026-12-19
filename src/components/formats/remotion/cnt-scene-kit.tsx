"use client";

import React from "react";
import { match } from "ts-pattern";
import { filter, join, map, round, split, trim } from "lodash-es";
import { RUNNING_KAMPUNG, RUNNING_SHORTS, type Grid, type Members } from "../labs/cnt-math";
import type { StageLabels } from "./stage-kit";

export const CNT_VIEW = "0 0 880 330";

export const HUE = {
  dusk: "#1E2B26",
  wall: "#F3E1A6",
  roof: "#A8432F",
  door: "#2F6B4A",
  ink: "#F6F0E4",
  gold: "#EBC163",
  teal: "#49B6C6",
  coral: "#F06449",
  green: "#2F8F6A",
  muted: "rgba(246,240,228,0.55)",
  faint: "rgba(246,240,228,0.1)",
};

/**
 * The running example from the stage labels: `lists` holds one group per house, separated by "|", each a
 * comma list of house marks (empty for ∅), e.g. "1,2|1,3|2,3,4|". Falls back to the rakit's kampung.
 */
export function exampleOf(t: StageLabels): { shorts: string[]; grid: Grid } {
  const shorts = t.houses ? map(split(t.houses, ","), trim) : RUNNING_SHORTS;
  if (!t.lists) return { shorts, grid: RUNNING_KAMPUNG };
  const rows = map(split(t.lists, "|"), (row) => map(filter(split(row, ","), (s) => trim(s) !== ""), trim));
  return { shorts, grid: map(shorts, (_, x) => map(shorts, (y) => (rows[x] ?? []).includes(y))) };
}

/** A plain-text group of houses for the stage, e.g. {2, 4} or ∅. */
export const plainGroup = (shorts: string[], s: Members) => {
  const m = filter(shorts, (_, y) => s[y]);
  return m.length === 0 ? "∅" : `{${join(m, ", ")}}`;
};

/** A small Betawi house seen from the front: plinth, wall, green door, red gable roof with a white fringe, and its mark. */
export function HouseSvg({ x, y, mark, isLit = false, glow = 0 }: { readonly x: number; readonly y: number; readonly mark: string; readonly isLit?: boolean; readonly glow?: number }) {
  const glowHalo = glow > 0 ? <circle cx={x} cy={y - 18} r={round(30 + glow * 6, 2)} fill={HUE.gold} opacity={round(glow * 0.25, 2)} /> : null;
  const doorLamp = isLit ? <circle cx={x + 13} cy={y - 21} r={4} fill={HUE.coral} stroke={HUE.gold} strokeWidth="1.5" /> : null;
  return (
    <g>
      {glowHalo}
      <rect x={x - 22} y={y - 4} width={44} height={6} rx={1.5} fill="#B9A58A" />
      <rect x={x - 18} y={y - 30} width={36} height={26} fill={HUE.wall} />
      <rect x={x - 5} y={y - 22} width={10} height={18} fill={HUE.door} />
      <path d={`M${x - 26} ${y - 28} L${x} ${y - 48} L${x + 26} ${y - 28} Z`} fill={HUE.roof} />
      <path d={`M${x - 24} ${y - 28} h48`} stroke="#F8F4EA" strokeWidth="2.5" strokeDasharray="3 2" />
      {doorLamp}
      <text x={x} y={y + 20} textAnchor="middle" fill={HUE.ink} fontSize="16" fontWeight="bold">{mark}</text>
    </g>
  );
}

/** A rolled guest list: a paper scroll with a red tie, its group written on it. */
export function ScrollSvg({ x, y, text, tone = "plain", w = 72, opacity = 1 }: { readonly x: number; readonly y: number; readonly text: string; readonly tone?: "plain" | "gold" | "coral"; readonly w?: number; readonly opacity?: number }) {
  const paper = match(tone)
    .with("gold", () => HUE.gold)
    .with("coral", () => HUE.coral)
    .otherwise(() => "#F2ECD8");
  return (
    <g opacity={round(opacity, 2)}>
      <rect x={x - w / 2} y={y - 12} width={w} height={24} rx={5} fill={paper} />
      <rect x={x - w / 2 - 4} y={y - 14} width={6} height={28} rx={3} fill="#C9A35D" />
      <rect x={x + w / 2 - 2} y={y - 14} width={6} height={28} rx={3} fill="#C9A35D" />
      <text x={x} y={y + 5} textAnchor="middle" fill={HUE.dusk} fontSize="13" fontWeight="bold">{text}</text>
    </g>
  );
}

/** One cell of the sheet of lists: a tick (house invited) or an empty box; `ring` marks the diagonal. */
export function CellSvg({ x, y, isOn, ring = 0, tone = "green", opacity = 1 }: { readonly x: number; readonly y: number; readonly isOn: boolean; readonly ring?: number; readonly tone?: "green" | "coral"; readonly opacity?: number }) {
  const fill = match({ isOn, tone })
    .with({ isOn: false }, () => HUE.faint)
    .with({ tone: "coral" }, () => HUE.coral)
    .otherwise(() => HUE.green);
  const tick = isOn ? <path d={`M${x + 10} ${y + 13} l5 5 l9 -10`} stroke={HUE.ink} strokeWidth="2.5" fill="none" /> : null;
  const diagonalRing = ring > 0 ? <rect x={x - 3} y={y - 3} width={40} height={32} rx={8} fill="none" stroke={HUE.gold} strokeWidth="2.5" opacity={round(ring, 2)} /> : null;
  return (
    <g opacity={round(opacity, 2)}>
      <rect x={x} y={y} width={34} height={26} rx={6} fill={fill} stroke={HUE.muted} strokeWidth="1" />
      {tick}
      {diagonalRing}
    </g>
  );
}
