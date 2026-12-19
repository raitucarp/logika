"use client";

import React from "react";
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
  const rows = map(split(t.lists, "|"), (row) =>
    map(
      filter(split(row, ","), (s) => trim(s) !== ""),
      trim,
    ),
  );
  return { shorts, grid: map(shorts, (_, x) => map(shorts, (y) => (rows[x] ?? []).includes(y))) };
}

/** A plain-text group of houses for the stage, e.g. {2, 4} or ∅. */
export const plainGroup = (shorts: string[], s: Members) => {
  const m = filter(shorts, (_, y) => s[y]);
  return m.length === 0 ? "∅" : `{${join(m, ", ")}}`;
};

const HOUSE_SVG = {
  lamp: { r: 4, fill: HUE.coral, stroke: HUE.gold, strokeWidth: "1.5" },
  plinth: { width: 44, height: 6, rx: 1.5, fill: "#B9A58A" },
  wall: { width: 36, height: 26, fill: HUE.wall },
  door: { width: 10, height: 18, fill: HUE.door },
  fringe: { stroke: "#F8F4EA", strokeWidth: "2.5", strokeDasharray: "3 2" },
  markText: { textAnchor: "middle", fill: HUE.ink, fontSize: "16", fontWeight: "bold" },
} as const;

/** A small Betawi house seen from the front: plinth, wall, green door, red gable roof with a white fringe, and its mark. */
export function HouseSvg({
  x,
  y,
  mark,
  isLit = false,
  glow = 0,
}: {
  readonly x: number;
  readonly y: number;
  readonly mark: string;
  readonly isLit?: boolean;
  readonly glow?: number;
}) {
  const halo = { cx: x, cy: y - 18, r: round(30 + glow * 6, 2), opacity: round(glow * 0.25, 2) };
  const glowHalo = glow > 0 ? <circle {...halo} fill={HUE.gold} /> : null;
  const lamp = { cx: x + 13, cy: y - 21 };
  const doorLamp = isLit ? <circle {...lamp} {...HOUSE_SVG.lamp} /> : null;
  const plinth = { x: x - 22, y: y - 4 };
  const wall = { x: x - 18, y: y - 30 };
  const door = { x: x - 5, y: y - 22 };
  const roofPath = `M${x - 26} ${y - 28} L${x} ${y - 48} L${x + 26} ${y - 28} Z`;
  const fringePath = `M${x - 24} ${y - 28} h48`;
  const markTextY = y + 20;
  return (
    <g>
      {glowHalo}
      <rect {...plinth} {...HOUSE_SVG.plinth} />
      <rect {...wall} {...HOUSE_SVG.wall} />
      <rect {...door} {...HOUSE_SVG.door} />
      <path d={roofPath} fill={HUE.roof} />
      <path d={fringePath} {...HOUSE_SVG.fringe} />
      {doorLamp}
      <text x={x} y={markTextY} {...HOUSE_SVG.markText}>
        {mark}
      </text>
    </g>
  );
}
