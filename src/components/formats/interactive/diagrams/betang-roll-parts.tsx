import React from "react";
import { map, range } from "lodash-es";
import { INK, NO_OUTLINE, washOf } from "./inks";

const RIVER = washOf(INK.gold, 18);

export const FLOOR = 48;

const DOORS = range(-3, 4);

export const doorX = (d: number) => 60 + d * 14;

/** The hop order over the staircase: f(1), f(2), … = 0, 1, −1, 2, −2, 3, −3. */
export const HOP = [0, 1, -1, 2, -2, 3, -3];

const turnOf = (d: number) => (d > 0 ? 2 * d : -2 * d + 1);

const HOUSE = {
  stilt: { stroke: INK.soft, strokeWidth: "1.4" },
  wallLines: { d: `M6 26 V${FLOOR} M114 26 V${FLOOR}`, stroke: INK.soft, strokeWidth: "0.8", strokeDasharray: "2 2" },
  bank: { d: "M2 76 H118", stroke: INK.soft, strokeWidth: "1", opacity: 0.5 },
  river: { x: 2, y: 72, width: 116, height: 8, fill: RIVER, stroke: NO_OUTLINE },
  floor: { d: `M4 ${FLOOR} H116`, stroke: INK.soft, strokeWidth: "2" },
  roof: { stroke: INK.soft, strokeWidth: "1.6" },
} as const;

/** Ironwood stilts, the plank floor, the long shingle roof, and the brown river below. */
export function House({ hasWalls = false }: { readonly hasWalls?: boolean }) {
  const stilts = map(range(0, 9), (k) => {
    const stiltPath = `M${12 + k * 12} ${FLOOR} V70`;
    return <path key={k} d={stiltPath} {...HOUSE.stilt} />;
  });
  const roofPath = `M4 ${hasWalls ? 26 : 30} L60 14 L116 ${hasWalls ? 26 : 30}`;
  const sideWalls = hasWalls ? <path {...HOUSE.wallLines} /> : null;
  return (
    <>
      <path {...HOUSE.bank} />
      <rect {...HOUSE.river} />
      {stilts}
      <path {...HOUSE.floor} />
      <path d={roofPath} {...HOUSE.roof} />
      {sideWalls}
    </>
  );
}

const DOOR = {
  lampGlow: { cy: FLOOR - 18.5, r: 1.8, fill: INK.gold, stroke: NO_OUTLINE },
  turnNumber: { y: FLOOR - 22, textAnchor: "middle", fontSize: "4.5", fill: INK.gold, stroke: NO_OUTLINE, fontWeight: "bold" },
  frame: { y: FLOOR - 15, width: 8, height: 15, rx: 1, stroke: INK.soft, strokeWidth: "1.2" },
  number: { y: FLOOR + 7, textAnchor: "middle", fontSize: "5", fill: INK.soft, stroke: NO_OUTLINE },
} as const;

/** One bilik door with its number; `isLit` adds the lamp above it. */
function Door({ d, isLit = false, turn }: { readonly d: number; readonly isLit?: boolean; readonly turn?: number }) {
  const x = doorX(d);
  const doorFill = d === 0 ? washOf(INK.primary, 25) : "none";
  const lamp = isLit ? <circle cx={x} {...DOOR.lampGlow} /> : null;
  const turnLabel =
    turn !== undefined ? (
      <text x={x} {...DOOR.turnNumber}>
        {turn}
      </text>
    ) : null;
  const frameX = x - 4;
  return (
    <g>
      <rect x={frameX} {...DOOR.frame} fill={doorFill} />
      <text x={x} {...DOOR.number}>
        {d}
      </text>
      {lamp}
      {turnLabel}
    </g>
  );
}

const ROW = {
  leftMore: { x: 6, y: FLOOR - 6, fontSize: "6", fill: INK.soft, stroke: NO_OUTLINE },
  rightMore: { x: 108, y: FLOOR - 6, fontSize: "6", fill: INK.soft, stroke: NO_OUTLINE },
} as const;

export function Row({ isLit = false, hasTurns = false }: { readonly isLit?: boolean; readonly hasTurns?: boolean }) {
  const doors = map(DOORS, (d) => {
    const doorTurn = hasTurns ? turnOf(d) : undefined;
    return <Door key={d} d={d} isLit={isLit} turn={doorTurn} />;
  });
  return (
    <>
      {doors}
      <text {...ROW.leftMore}>…</text>
      <text {...ROW.rightMore}>…</text>
    </>
  );
}

const STAIR = {
  notch: { stroke: INK.soft, strokeWidth: "1" },
  log: { d: `M60 ${FLOOR} L66 74`, stroke: INK.soft, strokeWidth: "2.4" },
  head: { cx: 52, cy: FLOOR - 9, r: 2, stroke: INK.soft, strokeWidth: "1" },
  body: { d: `M49 ${FLOOR} q3 -6 6 0`, stroke: INK.primary, strokeWidth: "1.4" },
} as const;

/** The notched log climbing from the bank to door 0, with Tambi Ruhui seated at its head. */
export function Stair() {
  const notches = map(range(1, 5), (k) => {
    const notchPath = `M${60 + k * 1.2 - 2} ${FLOOR + k * 5.2} h4`;
    return <path key={k} d={notchPath} {...STAIR.notch} />;
  });
  return (
    <>
      <path {...STAIR.log} />
      {notches}
      <circle {...STAIR.head} />
      <path {...STAIR.body} />
    </>
  );
}
