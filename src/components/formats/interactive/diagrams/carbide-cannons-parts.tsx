import React from "react";
import { map, range, round } from "lodash-es";
import { RUNNING_LIST, diagonalBits, patternOf } from "@/components/formats/labs/red-math";
import { INK, NO_OUTLINE, washOf } from "./inks";

export const WOOD = washOf(INK.gold, 16);

export const COUNT = 6;

/** The set played on the cannons in steps 3 and 4: the even numbers, pattern 010101…. */
export const EVENS = patternOf({ kind: "evens" }, COUNT);

export const ROWS = map(RUNNING_LIST, (r) => patternOf(r, COUNT));

export const DIAG = diagonalBits(RUNNING_LIST);

export const cannonX = (i: number) => 14 + i * 16;

export const cellX = (c: number) => round(79 + c * 5.4, 2);

export const cellY = (r: number) => round(6 + r * 3.7 + (r === COUNT ? 1.2 : 0), 2);

const NUM_LABEL = { textAnchor: "middle", fontWeight: "bold", stroke: NO_OUTLINE } as const;

export function Num({
  x,
  y,
  v,
  color = INK.soft,
  size = 4.4,
}: {
  readonly x: number;
  readonly y: number;
  readonly v: number | string;
  readonly color?: string;
  readonly size?: number;
}) {
  return (
    <text x={x} y={y} {...NUM_LABEL} fontSize={size} fill={color}>
      {v}
    </text>
  );
}

const BANK = {
  wave: { stroke: INK.secondary, strokeWidth: "0.7", opacity: 0.7 },
  house: { stroke: INK.soft, strokeWidth: "0.8" },
  cradle: { stroke: INK.soft, strokeWidth: "0.9" },
  banks: { d: "M2 36 H118 M2 58 H118", stroke: INK.soft, strokeWidth: "0.8", opacity: 0.6 },
  deck: { x: 4, y: 66, width: 104, height: 5, rx: 1, fill: WOOD, stroke: INK.soft, strokeWidth: "1.1" },
} as const;

/** The near-bank deck with six cradles, the Kapuas, and the far bank with its houses. */
export function Bank() {
  const waves = map(range(3), (i) => {
    const wavePath = `M${8 + i * 22} ${42 + i * 5} q4 -2 8 0 t8 0`;
    return <path key={i} d={wavePath} {...BANK.wave} />;
  });
  const houses = map(range(4), (i) => {
    const houseKey = `h${i}`;
    const housePath = `M${6 + i * 14} 33 V26 L${11 + i * 14} 22 L${16 + i * 14} 26 V33`;
    return <path key={houseKey} d={housePath} {...BANK.house} />;
  });
  const cannonFeet = map(range(COUNT), (i) => {
    const cradleKey = `c${i}`;
    const cradlePath = `M${cannonX(i) - 3} 66 L${cannonX(i)} 61 L${cannonX(i) + 3} 66`;
    return <path key={cradleKey} d={cradlePath} {...BANK.cradle} />;
  });
  return (
    <>
      <path {...BANK.banks} />
      {waves}
      {houses}
      <rect {...BANK.deck} />
      {cannonFeet}
    </>
  );
}

const CANNONS = {
  knot: { stroke: INK.gold, strokeWidth: "1.2" },
  barrelEdge: { stroke: INK.soft, strokeWidth: "4.2", strokeLinecap: "round" },
  barrelCore: { stroke: WOOD, strokeWidth: "2.6", strokeLinecap: "round" },
  cannonNumber: { y: 79 },
} as const;

/** Six numbered log cannons, pointing up over the river; `hasRibbons` ties a ribbon on each member of Z. */
export function Cannons({ hasRibbons = false }: { readonly hasRibbons?: boolean }) {
  const cannons = map(range(COUNT), (i) => {
    const knotPath = `M${cannonX(i)} 59 l-3 3 M${cannonX(i)} 59 l-1 4`;
    const ribbon = hasRibbons && EVENS[i] === 1 ? <path d={knotPath} {...CANNONS.knot} /> : null;
    const barrelEdgePath = `M${cannonX(i) - 2} 64 L${cannonX(i) + 4} 53`;
    const barrelCorePath = `M${cannonX(i) - 2} 64 L${cannonX(i) + 4} 53`;
    const cannonNumberValue = i + 1;
    return (
      <g key={i}>
        <path d={barrelEdgePath} {...CANNONS.barrelEdge} />
        <path d={barrelCorePath} {...CANNONS.barrelCore} />
        {ribbon}
        <Num x={cannonX(i)} {...CANNONS.cannonNumber} v={cannonNumberValue} />
      </g>
    );
  });
  return <>{cannons}</>;
}
