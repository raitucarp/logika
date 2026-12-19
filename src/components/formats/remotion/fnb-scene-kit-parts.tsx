"use client";

import React from "react";
import { split, times, zipObject } from "lodash-es";
import { TONE_HEX, type SceneTone } from "./prop-scene-kit-parts";
import type { StageLabels } from "./stage-kit";

export const FNB_VIEW = "0 0 880 330";

/** A comma list from the stage labels, with a fallback. */
export const listOf = (t: StageLabels, key: string, fallback: string) => split(t[key] ?? fallback, ",");

export interface OvalArrow {
  readonly from: string;
  readonly to: string;
  /** Drawing progress 0 → 1. */
  readonly p: number;
  readonly tone?: SceneTone;
}

export interface OvalMapProps {
  readonly uid: string;
  readonly x: number;
  readonly y: number;
  readonly width: number;
  readonly height: number;
  readonly left: readonly string[];
  readonly right: readonly string[];
  readonly arrows: readonly OvalArrow[];
  readonly leftLabel?: string;
  readonly rightLabel?: string;
  /** Members of the right oval lit as the daerah hasil, fading in with `litP`. */
  readonly lit?: readonly string[];
  readonly litP?: number;
  /** Members of the left oval with a dashed gold ring (no value), fading in with `ringP`. */
  readonly ringed?: string[];
  readonly ringP?: number;
  /** Optional names written beside the dots (same order as `left` / `right`). */
  readonly leftNames?: string[];
  readonly rightNames?: string[];
}

export const spots = (ids: readonly string[], cx: number, cy: number, span: number) =>
  zipObject(
    ids,
    times(ids.length, (i) => ({ x: cx, y: cy + (ids.length > 1 ? (i / (ids.length - 1) - 0.5) * span : 0) })),
  );

/** Which oval a member stands in: arguments on the left, values on the right. */
export const SIDE = { argument: "l", value: "r" } as const;

export interface Spot {
  readonly x: number;
  readonly y: number;
}

interface OvalDotProps {
  readonly id: string;
  readonly spot: Spot;
  readonly r: number;
  readonly side: "l" | "r";
  readonly name?: string;
  readonly isRinged?: boolean;
  readonly ringP?: number;
  readonly isLit?: boolean;
  readonly litP?: number;
}

const OVAL_DOT = {
  ring: { fill: "none", stroke: TONE_HEX.gold, strokeWidth: "2.5", strokeDasharray: "5 4" },
  nameText: { fill: "rgba(246,240,228,0.8)", fontSize: "13" },
  disc: { fill: "#13202e", stroke: TONE_HEX.teal, strokeWidth: "2.5" },
  idText: { textAnchor: "middle", fill: TONE_HEX.base, fontWeight: "bold" },
} as const;

/** A member of one oval: its dot and id, the name beside it, and the ring or glow it has earned. */
export function OvalDot({ id, spot, r, side, name, isRinged = false, ringP = 0, isLit = false, litP = 0 }: OvalDotProps) {
  const ringRadius = r + 7;
  const ringedMark = isRinged ? <circle cx={spot.x} cy={spot.y} r={ringRadius} {...OVAL_DOT.ring} opacity={ringP} /> : null;
  const glow = { cx: spot.x, cy: spot.y, r: r + 6, opacity: 0.35 * litP };
  const litHalo = isLit ? <circle {...glow} fill={TONE_HEX.teal} /> : null;
  const dotFontSize = r > 12 ? 15 : 13;
  const nameX = side === "l" ? spot.x - r - 8 : spot.x + r + 8;
  const nameAnchor = side === "l" ? "end" : "start";
  const nameTextY = spot.y + 5;
  const nameLabel = name ? (
    <text x={nameX} y={nameTextY} textAnchor={nameAnchor} {...OVAL_DOT.nameText}>
      {name}
    </text>
  ) : null;
  const idTextY = spot.y + 5;
  return (
    <g>
      {ringedMark}
      {litHalo}
      <circle cx={spot.x} cy={spot.y} r={r} {...OVAL_DOT.disc} />
      <text x={spot.x} y={idTextY} {...OVAL_DOT.idText} fontSize={dotFontSize}>
        {id}
      </text>
      {nameLabel}
    </g>
  );
}
