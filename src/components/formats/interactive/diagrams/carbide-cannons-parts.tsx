import React from "react";
import { map, range, round } from "lodash-es";
import { RUNNING_LIST, diagonalBits, patternOf } from "@/components/formats/labs/red-math";
import { INK, NO_OUTLINE, washOf } from "./inks";
import type { RedSetRule } from "@/data/schema/reduction-lab";

export const WOOD = washOf(INK.gold, 16);

export const COUNT = 6;

/** The set played on the cannons in steps 3 and 4: the even numbers, pattern 010101…. */
export const EVENS = patternOf({ kind: "evens" }, COUNT);

const createRow = (rule: RedSetRule) => patternOf(rule, COUNT);

export const ROWS = map(RUNNING_LIST, createRow);

export const DIAGONAL = diagonalBits(RUNNING_LIST);

export const cannonX = (index: number) => 14 + index * 16;

export const cellX = (column: number) => round(79 + column * 5.4, 2);

export const cellY = (row: number) => round(6 + row * 3.7 + (row === COUNT ? 1.2 : 0), 2);

const NUMBER_LABEL = { textAnchor: "middle", fontWeight: "bold", stroke: NO_OUTLINE } as const;

interface NumberProps {
  readonly x: number;
  readonly y: number;
  readonly content: number | string;
  readonly color?: string;
  readonly size?: number;
}

export function Number({ x, y, content, color = INK.soft, size = 4.4 }: NumberProps) {
  return (
    <text x={x} y={y} {...NUMBER_LABEL} fontSize={size} fill={color}>
      {content}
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

const renderWave = (index: number) => {
  const wavePath = `M${8 + index * 22} ${42 + index * 5} q4 -2 8 0 t8 0`;
  return <path key={index} d={wavePath} {...BANK.wave} />;
};
const renderHouse = (index: number) => {
  const houseKey = `h${index}`;
  const housePath = `M${6 + index * 14} 33 V26 L${11 + index * 14} 22 L${16 + index * 14} 26 V33`;
  return <path key={houseKey} d={housePath} {...BANK.house} />;
};
const renderIndex = (index: number) => {
  const cradleKey = `c${index}`;
  const cradlePath = `M${cannonX(index) - 3} 66 L${cannonX(index)} 61 L${cannonX(index) + 3} 66`;
  return <path key={cradleKey} d={cradlePath} {...BANK.cradle} />;
};

/** The near-bank deck with six cradles, the Kapuas, and the far bank with its houses. */
export function Bank() {
  const waves = map(range(3), renderWave);
  const houses = map(range(4), renderHouse);
  const cannonFeet = map(range(COUNT), renderIndex);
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

interface CannonsProps {
  readonly hasRibbons?: boolean;
}

/** Six numbered log cannons, pointing up over the river; `hasRibbons` ties a ribbon on each member of Z. */
export function Cannons({ hasRibbons = false }: CannonsProps) {
  const renderCannon = (index: number) => {
    const knotPath = `M${cannonX(index)} 59 l-3 3 M${cannonX(index)} 59 l-1 4`;
    const ribbon = hasRibbons && EVENS[index] === 1 ? <path d={knotPath} {...CANNONS.knot} /> : null;
    const barrelEdgePath = `M${cannonX(index) - 2} 64 L${cannonX(index) + 4} 53`;
    const barrelCorePath = `M${cannonX(index) - 2} 64 L${cannonX(index) + 4} 53`;
    const cannonNumberValue = index + 1;
    return (
      <g key={index}>
        <path d={barrelEdgePath} {...CANNONS.barrelEdge} />
        <path d={barrelCorePath} {...CANNONS.barrelCore} />
        {ribbon}
        <Number x={cannonX(index)} {...CANNONS.cannonNumber} content={cannonNumberValue} />
      </g>
    );
  };
  const cannons = map(range(COUNT), renderCannon);
  return <>{cannons}</>;
}
