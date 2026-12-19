import React from "react";
import { map, range, round } from "lodash-es";
import { decimalsOf, term } from "@/components/formats/labs/cau-seq";
import { bisect } from "@/components/formats/labs/cau-bisect";
import { toNum } from "@/components/formats/labs/cau-rat";
import { INK, NO_OUTLINE, washOf } from "./inks";

const WOOD = washOf(INK.gold, 18);

export const AMBER = "color-mix(in srgb, var(--accent-gold) 70%, var(--accent-primary))";

export const TUNINGS = 6;

/** A tuning v between 1 and 2 drawn as a height: 1 at y = 72, 2 at y = 16. */
export const yOf = (v: number) => round(72 - (v - 1) * 56, 2);

export const xOf = (n: number) => 28 + n * 6;

export const BELOW = map(range(TUNINGS), (n) => toNum(decimalsOf(n)));

export const ABOVE = map(range(TUNINGS), (n) => toNum(term({ kind: "decimalsAbove" }, n)));

export const LAST = bisect(
  {
    id: "",
    label: "",
    kind: "squareBelow",
    value: { p: 2, q: 1 },
    top: { p: 2, q: 1 },
    bottom: { p: 1, q: 1 },
    setTex: "",
    lubTag: "",
    note: "",
  },
  4,
)[4];

const LABEL_TEXT = { textAnchor: "middle", fontWeight: "bold", stroke: NO_OUTLINE } as const;

export function Label({
  x,
  y,
  v,
  color = INK.soft,
  size = 4,
}: {
  readonly x: number;
  readonly y: number;
  readonly v: string;
  readonly color?: string;
  readonly size?: number;
}) {
  return (
    <text x={x} y={y} {...LABEL_TEXT} fontSize={size} fill={color}>
      {v}
    </text>
  );
}

const TUBE = {
  notch: { stroke: INK.soft, strokeWidth: "0.6" },
  peg: { cy: 10, r: 1.4, fill: INK.soft },
  tube: { x: 10, y: 8, width: 9, height: 68, rx: 2, fill: WOOD, stroke: INK.soft, strokeWidth: "1" },
  stand: { d: "M6 80 H23 L21 76 H8 Z", fill: INK.soft, fillOpacity: "0.4", stroke: INK.soft, strokeWidth: "0.6" },
} as const;

/** Step 1 · the bamboo tube on its stand, with the row of pegs at the top. */
export function Tube() {
  const tubeNotches = map([30, 54], (y) => {
    const notchPath = `M10 ${y} H19`;
    return <path key={y} d={notchPath} {...TUBE.notch} />;
  });
  const tuningPegs = map(range(TUNINGS), (n) => <circle key={n} cx={xOf(n)} {...TUBE.peg} />);
  return (
    <>
      <rect {...TUBE.tube} />
      {tubeNotches}
      <path {...TUBE.stand} />
      {tuningPegs}
    </>
  );
}

const STRINGS = {
  string: { stroke: INK.soft, strokeWidth: "0.4" },
  bridge: { width: 3.2, height: 2, fill: AMBER },
  turnNumber: { y: 81, size: 3.4 },
} as const;

/** Step 2 · one string per turn n, Bapa Lodo's bridge on each at 1; 1,4; 1,41; … */
export function Strings() {
  const strings = map(range(TUNINGS), (n) => {
    const stringPath = `M${xOf(n)} 11 V76`;
    const bridge = { x: xOf(n) - 1.6, y: yOf(BELOW[n]) - 1 };
    return (
      <g key={n}>
        <path d={stringPath} {...STRINGS.string} />
        <rect {...bridge} {...STRINGS.bridge} />
        <Label x={xOf(n)} {...STRINGS.turnNumber} v={String(n)} />
      </g>
    );
  });
  return <>{strings}</>;
}

const RING = {
  band: {
    x: xOf(1) - 3,
    y: yOf(1.5),
    width: xOf(TUNINGS - 1) - xOf(1) + 6,
    height: yOf(1.4) - yOf(1.5),
    fill: INK.gold,
    fillOpacity: "0.3",
    stroke: INK.gold,
    strokeWidth: "0.8",
    strokeDasharray: "2 1",
  },
  startLine: { d: `M${xOf(0) + 3} 14 V78`, stroke: INK.gold, strokeWidth: "0.6", strokeDasharray: "1.5 1" },
  startLabel: { x: xOf(0) + 3, y: 13, v: "ℓ", color: INK.gold, size: 4 },
} as const;

/** Step 3 · the ε band of height 1/10 that holds every bridge after turn ℓ = 0. */
export function Ring() {
  return (
    <>
      <rect {...RING.band} />
      <path {...RING.startLine} />
      <Label {...RING.startLabel} />
    </>
  );
}
