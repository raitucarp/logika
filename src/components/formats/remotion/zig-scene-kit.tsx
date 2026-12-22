"use client";

import React from "react";
import { map, range, round, slice, join } from "lodash-es";
import * as Drawing from "@/components/ui/Drawing";

export const ZIG_VIEW = "0 0 880 330";

export const HUE = {
  dike: "#8A6F55",
  brine: "#7FAEB6",
  salt: "#F7F4EC",
  ink: "#F6F0E4",
  dark: "#3B2F24",
  gold: "#EBC163",
  teal: "#49B6C6",
  warn: "#F06449",
  muted: "rgba(246,240,228,0.55)",
};

const TRAIL_LINE = {
  fill: "none",
  strokeWidth: "3",
  strokeLinecap: "round",
  strokeLinejoin: "round",
  opacity: 0.85,
} as const;

interface PanAddress {
  readonly row: number;
  readonly column: number;
}

interface TrailSvgProps {
  readonly x: number;
  readonly y: number;
  readonly cell: number;
  readonly points: readonly PanAddress[];
  /** How many legs are drawn so far, with the part of the next one. */
  readonly drawnLegs: number;
  readonly color?: string;
}

/** The rake's trail through pan centres (only the part drawn so far: `p` from 0 to the number of legs). */
export function TrailSvg({ x, y, cell, points, drawnLegs, color = HUE.gold }: TrailSvgProps) {
  const wholeLegs = Math.floor(drawnLegs);
  const legPart = drawnLegs - wholeLegs;
  const reachedPans = slice(points, 0, Math.min(points.length, wholeLegs + 1));
  const nextPan = points[wholeLegs + 1];
  const lastPan = reachedPans[reachedPans.length - 1];
  const partWay =
    nextPan && lastPan
      ? [
          {
            row: lastPan.row + (nextPan.row - lastPan.row) * legPart,
            column: lastPan.column + (nextPan.column - lastPan.column) * legPart,
          },
        ]
      : [];
  const createTrailPoint = ({ column, row }: PanAddress) =>
    `${round(x + column * cell + cell / 2, 2)},${round(y + row * cell + cell / 2, 2)}`;
  const trailPoints = join(map([...reachedPans, ...partWay], createTrailPoint), " ");
  return <Drawing.Polyline points={trailPoints} stroke={color} {...TRAIL_LINE} />;
}

const RAKE = {
  handle: { x1: 0, y1: 0, x2: 22, y2: -26, stroke: "#C99A62", strokeWidth: "3", strokeLinecap: "round" },
  head: { x: -9, y: -2, width: 18, height: 4, rx: "1.5", fill: "#8A5A33" },
  tooth: { y1: 2, y2: 7, stroke: "#8A5A33", strokeWidth: "1.6" },
} as const;
const RAKE_TOOTH_COUNT = 5;
const FIRST_TOOTH_X = -7;
const TOOTH_GAP = 3.5;

const renderToothIndex = (toothIndex: number) => {
  const toothX = FIRST_TOOTH_X + toothIndex * TOOTH_GAP;
  return <line key={toothIndex} x1={toothX} x2={toothX} {...RAKE.tooth} />;
};

interface RakeSvgProps {
  readonly x: number;
  readonly y: number;
}

/** The salt farmer's rake as a small mark: a handle and a toothed head. */
export function RakeSvg({ x, y }: RakeSvgProps) {
  const rakePlace = `translate(${round(x, 2)} ${round(y, 2)})`;
  const rakeTeeth = map(range(RAKE_TOOTH_COUNT), renderToothIndex);
  return (
    <Drawing.Group transform={rakePlace}>
      <Drawing.Line {...RAKE.handle} />
      <Drawing.Rectangle {...RAKE.head} />
      {rakeTeeth}
    </Drawing.Group>
  );
}
