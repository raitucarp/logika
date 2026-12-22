"use client";

import React from "react";
import { split, times, zipObject } from "lodash-es";
import { TONE_HEX, type SceneTone } from "./prop-scene-kit-parts";
import type { StageLabels } from "./stage-kit";
import * as Drawing from "@/components/ui/Drawing";

export const FUNCTION_BASICS_VIEW = "0 0 880 330";

/** A comma list from the stage labels, with a fallback. */
export const listOf = (labels: StageLabels, key: string, fallback: string) => split(labels[key] ?? fallback, ",");

export interface OvalArrow {
  readonly from: string;
  readonly to: string;
  /** Drawing progress 0 → 1. */
  readonly progress: number;
  readonly tone?: SceneTone;
}

export interface OvalMapProps {
  readonly uniqueIdentifier: string;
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
  readonly litProgress?: number;
  /** Members of the left oval with a dashed gold ring (no value), fading in with `ringP`. */
  readonly ringed?: string[];
  readonly ringProgress?: number;
  /** Optional names written beside the dots (same order as `left` / `right`). */
  readonly leftNames?: string[];
  readonly rightNames?: string[];
}

export const spots = (ids: readonly string[], centerX: number, centerY: number, span: number) => {
  const toSpotPoint = (index: number) => ({
    x: centerX,
    y: centerY + (ids.length > 1 ? (index / (ids.length - 1) - 0.5) * span : 0),
  });
  return zipObject(ids, times(ids.length, toSpotPoint));
};

/** Which oval a member stands in: arguments on the left, values on the right. */
export const SIDE = { argument: "l", value: "r" } as const;

export interface Spot {
  readonly x: number;
  readonly y: number;
}

interface OvalDotProps {
  readonly id: string;
  readonly spot: Spot;
  readonly radius: number;
  readonly side: "l" | "r";
  readonly name?: string;
  readonly isRinged?: boolean;
  readonly ringProgress?: number;
  readonly isLit?: boolean;
  readonly litProgress?: number;
}

const OVAL_DOT = {
  ring: { fill: "none", stroke: TONE_HEX.gold, strokeWidth: "2.5", strokeDasharray: "5 4" },
  nameText: { fill: "rgba(246,240,228,0.8)", fontSize: "13" },
  disc: { fill: "#13202e", stroke: TONE_HEX.teal, strokeWidth: "2.5" },
  idText: { textAnchor: "middle", fill: TONE_HEX.base, fontWeight: "bold" },
} as const;

/** A member of one oval: its dot and id, the name beside it, and the ring or glow it has earned. */
export function OvalDot({
  id,
  spot,
  radius,
  side,
  name,
  isRinged = false,
  ringProgress = 0,
  isLit = false,
  litProgress = 0,
}: OvalDotProps) {
  const ringRadius = radius + 7;
  const ringedMark = isRinged ? (
    <Drawing.Circle cx={spot.x} cy={spot.y} r={ringRadius} {...OVAL_DOT.ring} opacity={ringProgress} />
  ) : null;
  const glow = { cx: spot.x, cy: spot.y, r: radius + 6, opacity: 0.35 * litProgress };
  const litHalo = isLit ? <Drawing.Circle {...glow} fill={TONE_HEX.teal} /> : null;
  const dotFontSize = radius > 12 ? 15 : 13;
  const nameX = side === "l" ? spot.x - radius - 8 : spot.x + radius + 8;
  const nameAnchor = side === "l" ? "end" : "start";
  const nameTextY = spot.y + 5;
  const nameLabel = name ? (
    <Drawing.Text x={nameX} y={nameTextY} textAnchor={nameAnchor} {...OVAL_DOT.nameText}>
      {name}
    </Drawing.Text>
  ) : null;
  const idTextY = spot.y + 5;
  return (
    <Drawing.Group>
      {ringedMark}
      {litHalo}
      <Drawing.Circle cx={spot.x} cy={spot.y} r={radius} {...OVAL_DOT.disc} />
      <Drawing.Text x={spot.x} y={idTextY} {...OVAL_DOT.idText} fontSize={dotFontSize}>
        {id}
      </Drawing.Text>
      {nameLabel}
    </Drawing.Group>
  );
}
