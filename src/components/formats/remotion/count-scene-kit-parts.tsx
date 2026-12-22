"use client";

import React from "react";
import { filter, join, map, round, split, trim, includes } from "lodash-es";
import { RUNNING_KAMPUNG, RUNNING_SHORTS, type Grid, type Members } from "../labs/count-math";
import type { StageLabels } from "./stage-kit";
import * as Drawing from "@/components/ui/Drawing";

export const COUNT_VIEW = "0 0 880 330";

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

const isFilledMark = (mark: string) => trim(mark) !== "";
const createRow = (row: string) => map(filter(split(row, ","), isFilledMark), trim);

/**
 * The running example from the stage labels: `lists` holds one group per house, separated by "|", each a
 * comma list of house marks (empty for ∅), e.g. "1,2|1,3|2,3,4|". Falls back to the rakit's kampung.
 */
export function exampleOf(labels: StageLabels): { shorts: string[]; grid: Grid } {
  const shorts = labels.houses ? map(split(labels.houses, ","), trim) : RUNNING_SHORTS;
  if (!labels.lists) return { shorts, grid: RUNNING_KAMPUNG };
  const rows = map(split(labels.lists, "|"), createRow);
  const createMembershipRow = (_: string, x: number) => {
    const isMarkInRow = (y: string) => includes(rows[x] ?? [], y);
    return map(shorts, isMarkInRow);
  };
  return { shorts, grid: map(shorts, createMembershipRow) };
}

/** A plain-text group of houses for the stage, e.g. {2, 4} or ∅. */
export const plainGroup = (shorts: string[], members: Members) => {
  const isGroupMember = (_: string, y: number) => members[y];
  const memberMarks = filter(shorts, isGroupMember);
  return memberMarks.length === 0 ? "∅" : `{${join(memberMarks, ", ")}}`;
};

const HOUSE_SVG = {
  lamp: { r: 4, fill: HUE.coral, stroke: HUE.gold, strokeWidth: "1.5" },
  plinth: { width: 44, height: 6, rx: 1.5, fill: "#B9A58A" },
  wall: { width: 36, height: 26, fill: HUE.wall },
  door: { width: 10, height: 18, fill: HUE.door },
  fringe: { stroke: "#F8F4EA", strokeWidth: "2.5", strokeDasharray: "3 2" },
  markText: { textAnchor: "middle", fill: HUE.ink, fontSize: "16", fontWeight: "bold" },
} as const;

interface HouseSvgProps {
  readonly x: number;
  readonly y: number;
  readonly mark: string;
  readonly isLit?: boolean;
  readonly glow?: number;
}

/** A small Betawi house seen from the front: plinth, wall, green door, red gable roof with a white fringe, and its mark. */
export function HouseSvg({ x, y, mark, isLit = false, glow = 0 }: HouseSvgProps) {
  const halo = { cx: x, cy: y - 18, r: round(30 + glow * 6, 2), opacity: round(glow * 0.25, 2) };
  const glowHalo = glow > 0 ? <Drawing.Circle {...halo} fill={HUE.gold} /> : null;
  const lamp = { cx: x + 13, cy: y - 21 };
  const doorLamp = isLit ? <Drawing.Circle {...lamp} {...HOUSE_SVG.lamp} /> : null;
  const plinth = { x: x - 22, y: y - 4 };
  const wall = { x: x - 18, y: y - 30 };
  const door = { x: x - 5, y: y - 22 };
  const roofPath = `M${x - 26} ${y - 28} L${x} ${y - 48} L${x + 26} ${y - 28} Z`;
  const fringePath = `M${x - 24} ${y - 28} h48`;
  const markTextY = y + 20;
  return (
    <Drawing.Group>
      {glowHalo}
      <Drawing.Rectangle {...plinth} {...HOUSE_SVG.plinth} />
      <Drawing.Rectangle {...wall} {...HOUSE_SVG.wall} />
      <Drawing.Rectangle {...door} {...HOUSE_SVG.door} />
      <Drawing.Path d={roofPath} fill={HUE.roof} />
      <Drawing.Path d={fringePath} {...HOUSE_SVG.fringe} />
      {doorLamp}
      <Drawing.Text x={x} y={markTextY} {...HOUSE_SVG.markText}>
        {mark}
      </Drawing.Text>
    </Drawing.Group>
  );
}
