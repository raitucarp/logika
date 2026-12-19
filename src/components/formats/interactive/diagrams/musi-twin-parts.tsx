import React from "react";
import { map, times } from "lodash-es";
import { INK, NO_OUTLINE, washOf } from "./inks";

const WATER = washOf(INK.secondary, 18);

const WOOD = washOf(INK.gold, 22);

/** The river's surface and the decks riding two units deep on it. */
export const SURFACE = 54;

export const DECK = 52;

export const RAFTS = { ulu: 48, ilir: 84 };

/** Where the crates stand on a deck: two side by side, one on top. */
export const CRATES = [
  { dx: 7, up: 0 },
  { dx: 10.2, up: 0 },
  { dx: 8.6, up: 3 },
];

const TXT_LABEL = { textAnchor: "middle", fontWeight: "bold", stroke: NO_OUTLINE } as const;

export function Txt({
  x,
  y,
  v,
  color = INK.soft,
  size = 3.8,
}: {
  readonly x: number;
  readonly y: number;
  readonly v: string;
  readonly color?: string;
  readonly size?: number;
}) {
  return (
    <text x={x} y={y} {...TXT_LABEL} fontSize={size} fill={color}>
      {v}
    </text>
  );
}

const RIVER = {
  bridge: { d: "M2 22 H118 M30 22 V6 M90 22 V6 M26 8 H34 M86 8 H94", stroke: INK.primary, strokeWidth: "1", opacity: 0.45 },
  water: { x: 30, y: SURFACE, width: 90, height: 30, fill: WATER, stroke: NO_OUTLINE },
  surface: { d: `M30 ${SURFACE} H120`, stroke: INK.secondary, strokeWidth: "0.8" },
} as const;

/** The river with the Ampera bridge behind it (always drawn). */
export function River() {
  return (
    <>
      <path {...RIVER.bridge} />
      <rect {...RIVER.water} />
      <path {...RIVER.surface} />
    </>
  );
}

const KEDAI = {
  person: { r: 1.8, stroke: NO_OUTLINE },
  bank: { d: "M0 58 H30 V84 H0 Z", fill: WOOD, stroke: NO_OUTLINE },
  frame: { d: "M3 46 H27 M5 46 V58 M25 46 V58 M4 30 L27 36 M5 31 V46", stroke: INK.soft, strokeWidth: "1" },
  table: { d: "M12 41 H20 M13 41 V46 M19 41 V46", stroke: INK.soft, strokeWidth: "0.8" },
} as const;

/** Step 1 · the coffee stall on the left bank: raised floor, lean-to roof, table, three people. */
export function Kedai() {
  const kedaiDots = map(
    [
      [8, 39],
      [16, 37],
      [24, 39],
    ],
    ([x, y], i) => <circle key={i} cx={x} cy={y} {...KEDAI.person} fill={[INK.soft, INK.secondary, INK.primary][i]} />,
  );
  return (
    <>
      <path {...KEDAI.bank} />
      <path {...KEDAI.frame} />
      <path {...KEDAI.table} />
      {kedaiDots}
    </>
  );
}

const RAFT = {
  bamboo: { cy: DECK + 2.2, r: 2.2, fill: WOOD, stroke: INK.soft, strokeWidth: "0.4" },
  timber: { y: DECK + 0.4, width: 4, height: 4, rx: 0.5, fill: WOOD, stroke: INK.soft, strokeWidth: "0.4" },
  deck: { stroke: INK.soft, strokeWidth: "1.4" },
  walls: { y: DECK - 9, width: 12, height: 9, fill: INK.surface, stroke: INK.soft, strokeWidth: "0.6" },
} as const;

/** Steps 2 and 3 · a raft house: bamboo circles (Ulu) or squared timber logs (Ilir) under the deck, a house with its roof. */
export function Raft({ x, who }: { readonly x: number; readonly who: "ulu" | "ilir" }) {
  const base =
    who === "ulu"
      ? times(5, (i) => {
          const bambooCx = x - 10 + i * 5;
          return <circle key={i} cx={bambooCx} {...RAFT.bamboo} />;
        })
      : times(5, (i) => {
          const timberX = x - 11.5 + i * 4.8;
          return <rect key={i} x={timberX} {...RAFT.timber} />;
        });
  const raftFill = who === "ulu" ? INK.primary : INK.secondary;
  const deckPath = `M${x - 13} ${DECK} H${x + 13}`;
  const wallsX = x - 6;
  const roofPath = `M${x - 8} ${DECK - 9} L${x} ${DECK - 14} L${x + 8} ${DECK - 9} Z`;
  return (
    <>
      {base}
      <path d={deckPath} {...RAFT.deck} />
      <rect x={wallsX} {...RAFT.walls} />
      <path d={roofPath} fill={raftFill} stroke={NO_OUTLINE} />
    </>
  );
}
