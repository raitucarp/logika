import React from "react";
import { map, round, sortedLastIndex } from "lodash-es";
import { INK, NO_OUTLINE, washOf } from "./inks";

const WOOD = washOf(INK.gold, 22);

export const MAST_X = 66;

/** Height of rung k of the rope ladder on the mast. */
export const rungY = (rungIndex: number) => round(41 - rungIndex * 5.6, 2);

/** Flag i of the row in front of the boat, grouped as on Indah's list: 1–8, 9–11, 12, 13. */
export const flagX = (index: number) => round(10 + index * 7 + sortedLastIndex([8, 11, 12], index) * 3, 2);

const TEXT_LABEL = { fontWeight: "bold", stroke: NO_OUTLINE } as const;

interface TextProps {
  readonly x: number;
  readonly y: number;
  readonly content: string;
  readonly color?: string;
  readonly size?: number;
  readonly anchor?: "start" | "middle";
}

export function Text({ x, y, content, color = INK.soft, size = 3.4, anchor = "start" }: TextProps) {
  return (
    <text x={x} y={y} textAnchor={anchor} fontSize={size} {...TEXT_LABEL} fill={color}>
      {content}
    </text>
  );
}

const TRESTLES = {
  beam: { stroke: INK.soft, strokeWidth: "1.4" },
  legs: { stroke: INK.soft, strokeWidth: "0.8" },
  sand: { d: "M2 66 H118", stroke: INK.soft, strokeWidth: "0.8" },
} as const;

const renderTrestle = (x: number) => {
  const beamPath = `M${x - 4} 52 H${x + 4}`;
  const legsPath = `M${x - 2} 52 L${x - 5} 66 M${x + 2} 52 L${x + 5} 66`;
  return (
    <g key={x}>
      <path d={beamPath} {...TRESTLES.beam} />
      <path d={legsPath} {...TRESTLES.legs} />
    </g>
  );
};

/** Step 1 · the sand and three sawhorse trestles. */
export function Trestles() {
  const trestles = map([32, 60, 88], renderTrestle);
  return (
    <>
      <path {...TRESTLES.sand} />
      {trestles}
    </>
  );
}

const HULL = {
  body: {
    d: "M8 38 Q32 54 60 53 Q90 54 113 36 L111 34 Q60 45 9 36 Z",
    fill: WOOD,
    stroke: INK.soft,
    strokeWidth: "0.8",
  },
  waterline: { d: "M16 44 Q60 52 104 43", stroke: INK.primary, strokeWidth: "0.9" },
} as const;

/** Step 2 · the slender hull, its bow raised to the right, the waterline band drawn under the sheer. */
export function Hull() {
  return (
    <>
      <path {...HULL.body} />
      <path {...HULL.waterline} />
    </>
  );
}

const OUTRIGGERS = {
  boom: { stroke: INK.soft, strokeWidth: "0.8" },
  float: { d: "M22 60 H98", stroke: INK.gold, strokeWidth: "1.6", strokeLinecap: "round" },
} as const;

const renderSpar = (x: number) => {
  const boomPath = `M${x} 44 Q${x} 56 ${x + 3} 60`;
  return <path key={x} d={boomPath} {...OUTRIGGERS.boom} />;
};

/** Step 3 · an outrigger float in front of the hull, tied by two curved booms. */
export function Outriggers() {
  const spars = map([40, 80], renderSpar);
  return (
    <>
      <path {...OUTRIGGERS.float} />
      {spars}
    </>
  );
}

const MAST = {
  pole: { d: `M${MAST_X} 44 V5`, stroke: INK.soft, strokeWidth: "1.2" },
  stays: {
    d: `M${MAST_X} 7 L${MAST_X + 10} 44 M${MAST_X} 7 L${MAST_X - 12} 43`,
    stroke: INK.soft,
    strokeWidth: "0.35",
  },
  sail: { d: `M${MAST_X} 40 L${MAST_X - 34} 34`, stroke: INK.soft, strokeWidth: "2.4", strokeLinecap: "round" },
} as const;

/** Step 4 · the mast with its stays and the sail furled along the boom. */
export function Mast() {
  return (
    <>
      <path {...MAST.pole} />
      <path {...MAST.stays} />
      <path {...MAST.sail} />
    </>
  );
}
