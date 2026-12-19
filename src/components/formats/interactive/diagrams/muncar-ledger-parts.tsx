import React from "react";
import { flatMap, head, last, map, range, round } from "lodash-es";
import type { IntSlip } from "@/data/schema/integers-lab";
import { NATS, RABU_SLIP, RACK_BALANCES } from "@/components/assembly3d/sculpt-muncar-example";
import { INK, NO_OUTLINE, washOf } from "./inks";

export const IN = "#2f6f9f";

export const OUT = "#c0533a";

const FLOORTONE = washOf(INK.soft, 8);

/** Board geometry: peg (m, k) at (px(m), py(k)), masuk to the right and keluar up. */
const STEP = 6.4;

export const px = (m: number) => round(13 + m * STEP, 2);

export const py = (k: number) => round(72 - k * STEP, 2);

export const bx = (d: number) => 68 + (d - RACK_BALANCES[0]) * 5.9;

const NUM_LABEL = { textAnchor: "middle", fontWeight: "bold", stroke: NO_OUTLINE } as const;

export function Num({
  x,
  y,
  v,
  color = INK.soft,
  size = 3.6,
}: {
  readonly x: number;
  readonly y: number;
  readonly v: string;
  readonly color?: string;
  readonly size?: number;
}) {
  return (
    <text x={x} y={y} {...NUM_LABEL} fontSize={size} fill={color}>
      {v}
    </text>
  );
}

const HALL = {
  pillar: { width: 3, height: 3, fill: IN, stroke: NO_OUTLINE },
  floor: { x: 2, y: 4, width: 116, height: 78, rx: 3, fill: FLOORTONE, stroke: INK.soft, strokeWidth: "0.6" },
  table: { x: 5, y: 20, width: 58, height: 62, rx: 1.5, fill: "none", stroke: INK.soft, strokeWidth: "0.8" },
} as const;

/** Step 1 · the hall floor, its four columns, and the low table. */
export function Hall() {
  const pillars = map(
    [
      [4, 6],
      [114, 6],
      [4, 78],
      [114, 78],
    ],
    ([x, y]) => {
      const pillarKey = `${x}-${y}`;
      const pillar = { x: x - 1.5, y: y - 1.5 };
      return <rect key={pillarKey} {...pillar} {...HALL.pillar} />;
    },
  );
  return (
    <>
      <rect {...HALL.floor} />
      {pillars}
      <rect {...HALL.table} />
    </>
  );
}

const BOARD = {
  peg: { r: 0.9, fill: INK.soft, stroke: NO_OUTLINE },
  inNumber: { y: 79.6, color: IN },
  outNumber: { x: 8, color: OUT },
} as const;

/** Step 2 · the board ℕ²: a peg per slip, numbers 0 … 7 along both edges. */
export function Board() {
  const pegs = flatMap(NATS, (k) => map(NATS, (m) => ({ m, k })));
  const boardPegs = map(pegs, ({ m, k }) => {
    const pegKey = `${m}-${k}`;
    return <circle key={pegKey} cx={px(m)} cy={py(k)} {...BOARD.peg} />;
  });
  const axisNumbers = map(NATS, (n) => {
    const outNumberY = py(n) + 1.3;
    return (
      <g key={n}>
        <Num x={px(n)} {...BOARD.inNumber} v={String(n)} />
        <Num {...BOARD.outNumber} y={outNumberY} v={String(n)} />
      </g>
    );
  });
  return (
    <>
      {boardPegs}
      {axisNumbers}
    </>
  );
}

const CRATES = {
  crate: { width: 8, height: 3.6, rx: 0.6, stroke: NO_OUTLINE },
  slipLabel: { x: 90, y: 83, v: `⟨${RABU_SLIP.masuk}, ${RABU_SLIP.keluar}⟩`, size: 4 },
} as const;

/** Step 3 · Wednesday's slip ⟨7, 2⟩: seven crates of fish in, two crates of ice out. */
export function Crates() {
  const col = (x: number, n: number, color: string) =>
    map(range(n), (i) => {
      const crateKey = `${x}-${i}`;
      const crateY = 74 - i * 4.4;
      return <rect key={crateKey} x={x} y={crateY} {...CRATES.crate} fill={color} />;
    });
  return (
    <>
      {col(80, RABU_SLIP.masuk, IN)}
      {col(92, RABU_SLIP.keluar, OUT)}
      <Num {...CRATES.slipLabel} />
    </>
  );
}

const CLASS_LINE = {
  line: { strokeWidth: "1.6", strokeLinecap: "round" },
  start: { r: 2.4, fill: "none", strokeWidth: "0.8" },
} as const;

/** A box as a line on the board: ring at its simplest slip, then on past the edge with an arrowhead. */
export function ClassLine({ line, color }: { readonly line: IntSlip[]; readonly color: string }) {
  const a = head(line);
  const b = last(line);
  if (!a || !b) return null;
  const ex = px(b.masuk) + STEP;
  const ey = py(b.keluar) - STEP;
  const linePath = `M${px(a.masuk)} ${py(a.keluar)} L${ex} ${ey}`;
  const arrowheadPath = `M${ex + 1.6} ${ey - 1.6} L${ex - 1.6} ${ey - 0.6} L${ex + 0.6} ${ey + 1.6} Z`;
  return (
    <g>
      <path d={linePath} stroke={color} {...CLASS_LINE.line} />
      <path d={arrowheadPath} fill={color} stroke={NO_OUTLINE} />
      <circle cx={px(a.masuk)} cy={py(a.keluar)} {...CLASS_LINE.start} stroke={color} />
    </g>
  );
}
