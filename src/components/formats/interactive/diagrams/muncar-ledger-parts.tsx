import { flatMap, head, last, map, range, round } from "lodash-es";
import type { IntegerSlip } from "@/data/schema/integers-lab";
import { NATS, RABU_SLIP, RACK_BALANCES } from "@/components/assembly3d/sculpt-muncar-example";
import { INK, NO_OUTLINE } from "./inks";
import { CLASS_LINE, CRATES, createPeg, FLOORTONE, NUMBER_LABEL, STEP } from "./muncar-ledger-parts-helpers";

interface RenderBoardPegInput {
  cratesIn: number;
  cratesOut: number;
}

export const IN = "#2f6f9f";

export const OUT = "#c0533a";

export const pegX = (cratesIn: number) => round(13 + cratesIn * STEP, 2);

export const pegY = (cratesOut: number) => round(72 - cratesOut * STEP, 2);

export const otherBoxX = (balance: number) => 68 + (balance - RACK_BALANCES[0]) * 5.9;

interface NumberProps {
  readonly x: number;
  readonly y: number;
  readonly content: string;
  readonly color?: string;
  readonly size?: number;
}

export function Number({ x, y, content, color = INK.soft, size = 3.6 }: NumberProps) {
  return (
    <text x={x} y={y} {...NUMBER_LABEL} fontSize={size} fill={color}>
      {content}
    </text>
  );
}

const HALL = {
  pillar: { width: 3, height: 3, fill: IN, stroke: NO_OUTLINE },
  floor: { x: 2, y: 4, width: 116, height: 78, rx: 3, fill: FLOORTONE, stroke: INK.soft, strokeWidth: "0.6" },
  table: { x: 5, y: 20, width: 58, height: 62, rx: 1.5, fill: "none", stroke: INK.soft, strokeWidth: "0.8" },
} as const;

const renderPillar = ([x, y]: number[]) => {
  const pillarKey = `${x}-${y}`;
  const pillar = { x: x - 1.5, y: y - 1.5 };
  return <rect key={pillarKey} {...pillar} {...HALL.pillar} />;
};

/** Step 1 · the hall floor, its four columns, and the low table. */
export function Hall() {
  const pillars = map(
    [
      [4, 6],
      [114, 6],
      [4, 78],
      [114, 78],
    ],
    renderPillar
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
const renderBoardPeg = ({ cratesIn, cratesOut }: RenderBoardPegInput) => {
  const pegKey = `${cratesIn}-${cratesOut}`;
  return <circle key={pegKey} cx={pegX(cratesIn)} cy={pegY(cratesOut)} {...BOARD.peg} />;
};
const renderAxisNumber = (nat: number) => {
  const outNumberY = pegY(nat) + 1.3;
  return (
    <g key={nat}>
      <Number x={pegX(nat)} {...BOARD.inNumber} content={String(nat)} />
      <Number {...BOARD.outNumber} y={outNumberY} content={String(nat)} />
    </g>
  );
};

/** Step 2 · the board ℕ²: a peg per slip, numbers 0 … 7 along both edges. */
export function Board() {
  const pegs = flatMap(NATS, createPeg);
  const boardPegs = map(pegs, renderBoardPeg);
  const axisNumbers = map(NATS, renderAxisNumber);
  return (
    <>
      {boardPegs}
      {axisNumbers}
    </>
  );
}

/** Step 3 · Wednesday's slip ⟨7, 2⟩: seven crates of fish in, two crates of ice out. */
export function Crates() {
  const column = (x: number, crateCount: number, color: string) => {
    const renderIndex = (index: number) => {
      const crateKey = `${x}-${index}`;
      const crateY = 74 - index * 4.4;
      return <rect key={crateKey} x={x} y={crateY} {...CRATES.crate} fill={color} />;
    };
    return map(range(crateCount), renderIndex);
  };
  return (
    <>
      {column(80, RABU_SLIP.masuk, IN)}
      {column(92, RABU_SLIP.keluar, OUT)}
      <Number {...CRATES.slipLabel} />
    </>
  );
}

interface ClassLineProps {
  readonly line: IntegerSlip[];
  readonly color: string;
}

/** A box as a line on the board: ring at its simplest slip, then on past the edge with an arrowhead. */
export function ClassLine({ line, color }: ClassLineProps) {
  const first = head(line);
  const second = last(line);
  if (!first || !second) return null;
  const endX = pegX(second.masuk) + STEP;
  const endY = pegY(second.keluar) - STEP;
  const linePath = `M${pegX(first.masuk)} ${pegY(first.keluar)} L${endX} ${endY}`;
  const arrowheadPath = `M${endX + 1.6} ${endY - 1.6} L${endX - 1.6} ${endY - 0.6} L${endX + 0.6} ${endY + 1.6} Z`;
  return (
    <g>
      <path d={linePath} stroke={color} {...CLASS_LINE.line} />
      <path d={arrowheadPath} fill={color} stroke={NO_OUTLINE} />
      <circle cx={pegX(first.masuk)} cy={pegY(first.keluar)} {...CLASS_LINE.start} stroke={color} />
    </g>
  );
}
