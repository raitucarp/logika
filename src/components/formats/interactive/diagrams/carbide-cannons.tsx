import React from "react";
import { flatMap, map, range } from "lodash-es";
import { match } from "ts-pattern";
import type { DiagramStepProps } from "./diagram-step";
import { INK } from "./inks";
import { WOOD, COUNT, EVENS, ROWS, DIAG, cannonX, cellX, cellY, Num, Bank, Cannons } from "./carbide-cannons-parts";

const VOLLEY = {
  glow: { cy: 50, r: 3.4, fill: INK.gold, fillOpacity: 0.5, stroke: INK.gold, strokeWidth: "0.8" },
  smoke: { cy: 50, r: 5.6, stroke: INK.gold, strokeWidth: "0.5", strokeDasharray: "1 1" },
  bit: { y: 43 },
} as const;

/** The volley of the evens: light and smoke over cannons 2, 4, 6, and the pattern 0 1 0 1 0 1 above them. */
function Volley() {
  const volleys = map(range(COUNT), (i) => {
    const glowCx = cannonX(i) + 6;
    const flash = EVENS[i] === 1 ? <circle cx={glowCx} {...VOLLEY.glow} /> : null;
    const smokeCx = cannonX(i) + 6;
    const smokeRing = EVENS[i] === 1 ? <circle cx={smokeCx} {...VOLLEY.smoke} /> : null;
    const numberColor = EVENS[i] === 1 ? INK.gold : INK.soft;
    const bitX = cannonX(i) + 6;
    return (
      <g key={i}>
        {flash}
        {smokeRing}
        <Num x={bitX} {...VOLLEY.bit} v={EVENS[i]} color={numberColor} />
      </g>
    );
  });
  return <>{volleys}</>;
}

const BOARD = {
  bitDot: { r: 1.3, stroke: INK.soft, strokeWidth: "0.4" },
  rowLabel: { x: 74, size: 2.6 },
  diagonalRing: { r: 2.1, stroke: INK.secondary, strokeWidth: "0.6" },
  flippedDot: { cy: cellY(COUNT), r: 1.4, stroke: INK.primary, strokeWidth: "0.5" },
  frame: { x: 70, y: 2, width: 46, rx: 1.2, fill: WOOD, stroke: INK.soft, strokeWidth: "1.1" },
} as const;

/** Kak Ros's board: the patterns of Z₁ … Z₆ in rows; with `hasDiagonal`, the diagonal is ringed and the flipped row lit under it. */
function Board({ hasDiagonal = false }: { readonly hasDiagonal?: boolean }) {
  const boardHeight = hasDiagonal ? 32 : 27;
  const bitDots = flatMap(ROWS, (bits, r) =>
    map(bits, (b, c) => {
      const bitFill = b === 1 ? INK.gold : "none";
      const bitDotKey = `${r}-${c}`;
      return <circle key={bitDotKey} cx={cellX(c)} cy={cellY(r)} {...BOARD.bitDot} fill={bitFill} />;
    }),
  );
  const rowLabels = map(range(COUNT), (r) => {
    const rowLabelKey = `z${r}`;
    const rowLabel = { y: cellY(r) + 1.2, v: `Z${r + 1}` };
    return <Num key={rowLabelKey} {...BOARD.rowLabel} {...rowLabel} />;
  });
  const diagonalRings = hasDiagonal
    ? map(range(COUNT), (k) => {
        const diagonalRingKey = `d${k}`;
        return <circle key={diagonalRingKey} cx={cellX(k)} cy={cellY(k)} {...BOARD.diagonalRing} />;
      })
    : null;
  const flippedDots = hasDiagonal
    ? map(DIAG, (b, c) => {
        const flippedFill = b === 1 ? INK.primary : "none";
        const flippedDotKey = `f${c}`;
        return <circle key={flippedDotKey} cx={cellX(c)} {...BOARD.flippedDot} fill={flippedFill} />;
      })
    : null;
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

const CARBIDE_CANNONS_STEPS = {
  ribbonedCannons: { hasRibbons: true },
  diagonalBoard: { hasDiagonal: true },
} as const;

export function CarbideCannonsDiagram({ stepNumber }: DiagramStepProps) {
  return match(stepNumber)
    .with(1, () => <Bank />)
    .with(2, () => (
      <>
        <Bank />
        <Cannons />
      </>
    ))
    .with(3, () => (
      <>
        <Bank />
        <Cannons {...CARBIDE_CANNONS_STEPS.ribbonedCannons} />
      </>
    ))
    .with(4, () => (
      <>
        <Bank />
        <Cannons {...CARBIDE_CANNONS_STEPS.ribbonedCannons} />
        <Volley />
      </>
    ))
    .with(5, () => (
      <>
        <Bank />
        <Cannons {...CARBIDE_CANNONS_STEPS.ribbonedCannons} />
        <Volley />
        <Board />
      </>
    ))
    .otherwise(() => (
      <>
        <Bank />
        <Cannons {...CARBIDE_CANNONS_STEPS.ribbonedCannons} />
        <Board {...CARBIDE_CANNONS_STEPS.diagonalBoard} />
      </>
    ));
}
