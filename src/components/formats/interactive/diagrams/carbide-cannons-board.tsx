import { flatMap, map, range } from "lodash-es";
import { INK } from "./inks";
import { WOOD, COUNT, ROWS, DIAGONAL, cellX, cellY, Number } from "./carbide-cannons-parts";
import type { Bit } from "@/components/formats/labs/red-math";

const BOARD = {
  bitDot: { r: 1.3, stroke: INK.soft, strokeWidth: "0.4" },
  rowLabel: { x: 74, size: 2.6 },
  diagonalRing: { r: 2.1, stroke: INK.secondary, strokeWidth: "0.6" },
  flippedDot: { cy: cellY(COUNT), r: 1.4, stroke: INK.primary, strokeWidth: "0.5" },
  frame: { x: 70, y: 2, width: 46, rx: 1.2, fill: WOOD, stroke: INK.soft, strokeWidth: "1.1" },
} as const;

const createBitDot = (bits: Bit[], index: number) => {
  const renderBit = (bit: Bit, otherIndex: number) => {
    const bitFill = bit === 1 ? INK.gold : "none";
    const bitDotKey = `${index}-${otherIndex}`;
    return <circle key={bitDotKey} cx={cellX(otherIndex)} cy={cellY(index)} {...BOARD.bitDot} fill={bitFill} />;
  };
  return map(bits, renderBit);
};

const renderRowLabel = (index: number) => {
  const rowLabelKey = `z${index}`;
  const rowLabel = { y: cellY(index) + 1.2, content: `Z${index + 1}` };
  return <Number key={rowLabelKey} {...BOARD.rowLabel} {...rowLabel} />;
};

const renderIndex = (index: number) => {
  const diagonalRingKey = `d${index}`;
  return <circle key={diagonalRingKey} cx={cellX(index)} cy={cellY(index)} {...BOARD.diagonalRing} />;
};

const renderFlippedDot = (bit: Bit, index: number) => {
  const flippedFill = bit === 1 ? INK.primary : "none";
  const flippedDotKey = `f${index}`;
  return <circle key={flippedDotKey} cx={cellX(index)} {...BOARD.flippedDot} fill={flippedFill} />;
};

interface BoardProps {
  readonly hasDiagonal?: boolean;
}

/** Kak Ros's board: the patterns of Z₁ … Z₆ in rows; with `hasDiagonal`, the diagonal is ringed and the flipped row lit under it. */
export function Board({ hasDiagonal = false }: BoardProps) {
  const boardHeight = hasDiagonal ? 32 : 27;
  const bitDots = flatMap(ROWS, createBitDot);
  const rowLabels = map(range(COUNT), renderRowLabel);
  const diagonalRings = hasDiagonal ? map(range(COUNT), renderIndex) : null;
  const flippedDots = hasDiagonal ? map(DIAGONAL, renderFlippedDot) : null;
  return (
    <>
      <rect {...BOARD.frame} height={boardHeight} />
      {bitDots}
      {rowLabels}
      {diagonalRings}
      {flippedDots}
    </>
  );
}
