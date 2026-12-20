import React from "react";
import { map, range, round } from "lodash-es";
import { decimalsOf, term } from "@/components/formats/labs/cauchy-sequence";
import { bisect } from "@/components/formats/labs/cauchy-bisect";
import { toNumber } from "@/components/formats/labs/cauchy-rational";
import { INK, NO_OUTLINE, washOf } from "./inks";

const WOOD = washOf(INK.gold, 18);

export const AMBER = "color-mix(in srgb, var(--accent-gold) 70%, var(--accent-primary))";

export const TUNINGS = 6;

/** A tuning v between 1 and 2 drawn as a height: 1 at y = 72, 2 at y = 16. */
export const yOf = (tuning: number) => round(72 - (tuning - 1) * 56, 2);

export const xOf = (tuningIndex: number) => 28 + tuningIndex * 6;

const readValueBelow = (tuningIndex: number) => toNumber(decimalsOf(tuningIndex));

export const BELOW = map(range(TUNINGS), readValueBelow);

const readValueAbove = (tuningIndex: number) => toNumber(term({ kind: "decimalsAbove" }, tuningIndex));

export const ABOVE = map(range(TUNINGS), readValueAbove);

export const LAST = bisect(
  {
    id: "",
    label: "",
    kind: "squareBelow",
    value: { numerator: 2, denominator: 1 },
    top: { numerator: 2, denominator: 1 },
    bottom: { numerator: 1, denominator: 1 },
    setTex: "",
    leastUpperBoundTag: "",
    note: "",
  },
  4,
)[4];

const LABEL_TEXT = { textAnchor: "middle", fontWeight: "bold", stroke: NO_OUTLINE } as const;

interface LabelProps {
  readonly x: number;
  readonly y: number;
  readonly content: string;
  readonly color?: string;
  readonly size?: number;
}

export function Label({ x, y, content, color = INK.soft, size = 4 }: LabelProps) {
  return (
    <text x={x} y={y} {...LABEL_TEXT} fontSize={size} fill={color}>
      {content}
    </text>
  );
}

const TUBE = {
  notch: { stroke: INK.soft, strokeWidth: "0.6" },
  peg: { cy: 10, r: 1.4, fill: INK.soft },
  tube: { x: 10, y: 8, width: 9, height: 68, rx: 2, fill: WOOD, stroke: INK.soft, strokeWidth: "1" },
  stand: { d: "M6 80 H23 L21 76 H8 Z", fill: INK.soft, fillOpacity: "0.4", stroke: INK.soft, strokeWidth: "0.6" },
} as const;

const renderTubeNotch = (y: number) => {
  const notchPath = `M10 ${y} H19`;
  return <path key={y} d={notchPath} {...TUBE.notch} />;
};
const renderTuningPeg = (tuningIndex: number) => <circle key={tuningIndex} cx={xOf(tuningIndex)} {...TUBE.peg} />;

/** Step 1 · the bamboo tube on its stand, with the row of pegs at the top. */
export function Tube() {
  const tubeNotches = map([30, 54], renderTubeNotch);
  const tuningPegs = map(range(TUNINGS), renderTuningPeg);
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

const renderString = (tuningIndex: number) => {
  const stringPath = `M${xOf(tuningIndex)} 11 V76`;
  const bridge = { x: xOf(tuningIndex) - 1.6, y: yOf(BELOW[tuningIndex]) - 1 };
  return (
    <g key={tuningIndex}>
      <path d={stringPath} {...STRINGS.string} />
      <rect {...bridge} {...STRINGS.bridge} />
      <Label x={xOf(tuningIndex)} {...STRINGS.turnNumber} content={String(tuningIndex)} />
    </g>
  );
};

/** Step 2 · one string per turn n, Bapa Lodo's bridge on each at 1; 1,4; 1,41; … */
export function Strings() {
  const strings = map(range(TUNINGS), renderString);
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
  startLabel: { x: xOf(0) + 3, y: 13, content: "ℓ", color: INK.gold, size: 4 },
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
