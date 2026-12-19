import React from "react";
import { join, map, range } from "lodash-es";
import { match } from "ts-pattern";
import { BEATS, SONGS, TUNE, TUNE_SET } from "@/components/assembly3d/sculpt-kolintang-example";
import type { DiagramStepProps } from "./diagram-step";
import { INK, NO_OUTLINE } from "./inks";
import { STRUCK, X0, CW, CH, OMA_Y, bx, by, Num, Frame, Bars } from "./kolintang-rows-parts";

const OMA_ROW = {
  omaBar: { y: OMA_Y + 0.3, width: CW - 1.6, height: CH - 2, rx: 0.8, strokeWidth: "1.1" },
  unknownBeat: { y: OMA_Y + 4, v: "?", size: 3.4 },
  rowLabel: { x: X0 - 6, y: OMA_Y + 4, v: "s̄", color: INK.secondary, size: 3.6 },
} as const;

/** Oma Tine's row: the flipped diagonal on beats 1 … 6, question marks where the book has no song yet. */
function OmaRow({ isClashing }: { readonly isClashing?: boolean }) {
  const omaBars = map(range(1, BEATS + 1), (n) => {
    const isKnown = n <= SONGS;
    const omaFill = TUNE[n - 1] === 1 ? STRUCK : "none";
    const omaStroke = isClashing ? INK.primary : INK.secondary;
    const omaBarX = bx(n) + 0.4;
    const unknownBeatX = bx(n) + CW / 2 - 0.6;
    return isKnown ? (
      <rect key={n} x={omaBarX} {...OMA_ROW.omaBar} fill={omaFill} stroke={omaStroke} />
    ) : (
      <Num key={n} x={unknownBeatX} {...OMA_ROW.unknownBeat} />
    );
  });
  return (
    <>
      <Num {...OMA_ROW.rowLabel} />
      {omaBars}
    </>
  );
}

const MALLETS_AND_SLATE = {
  handle: { stroke: INK.soft, strokeWidth: "1" },
  malletHead: { r: 2, fill: INK.primary, stroke: NO_OUTLINE },
  clashLine: { stroke: INK.primary, strokeWidth: "0.35", strokeDasharray: "0.8 0.8", opacity: 0.8 },
  slate: { x: 88, y: 14, width: 28, height: 22, rx: 1.5, stroke: INK.soft, strokeWidth: "1" },
  slateTitle: { x: 102, y: 23, v: "Z̄ =", size: 4, color: INK.secondary },
  slateSet: { x: 102, y: 31, v: `{${join(TUNE_SET, ", ")}, …}`, size: 3.8, color: INK.secondary },
} as const;

/** Step 6 · Oma's two mallets and the slate with the same tune read as a set of beats. */
function MalletsAndSlate() {
  const mallets = map([0, 1], (i) => {
    const handlePath = `M${92 + i * 6} ${66 - i * 2} L${104 + i * 6} ${48 - i * 2}`;
    const malletHead = { cx: 92 + i * 6, cy: 66 - i * 2 };
    return (
      <g key={i}>
        <path d={handlePath} {...MALLETS_AND_SLATE.handle} />
        <circle {...malletHead} {...MALLETS_AND_SLATE.malletHead} />
      </g>
    );
  });
  const clashLines = map(range(1, SONGS + 1), (k) => {
    const clashLinePath = `M${bx(k) + CW / 2 - 0.6} ${by(k) + CH - 0.8} L${bx(k) + CW / 2 - 0.6} ${OMA_Y}`;
    return <path key={k} d={clashLinePath} {...MALLETS_AND_SLATE.clashLine} />;
  });
  return (
    <>
      {mallets}
      <rect {...MALLETS_AND_SLATE.slate} />
      <Num {...MALLETS_AND_SLATE.slateTitle} />
      <Num {...MALLETS_AND_SLATE.slateSet} />
      {clashLines}
    </>
  );
}

const diagonal = (k: number, n: number) => (k === n ? INK.gold : null);

const clash = (k: number, n: number) => (k === n ? INK.primary : null);

const KOLINTANG_ROWS_STEPS = {
  plainBars: { isPainted: false },
  paintedBars: { isPainted: true },
  diagonalBars: { isPainted: true, ring: diagonal },
  clashingBars: { isPainted: true, ring: clash },
  clashingRow: { isClashing: true },
} as const;

export function KolintangRowsDiagram({ stepNumber }: DiagramStepProps) {
  return match(stepNumber)
    .with(1, () => <Frame />)
    .with(2, () => (
      <>
        <Frame />
        <Bars {...KOLINTANG_ROWS_STEPS.plainBars} />
      </>
    ))
    .with(3, () => (
      <>
        <Frame />
        <Bars {...KOLINTANG_ROWS_STEPS.paintedBars} />
      </>
    ))
    .with(4, () => (
      <>
        <Frame />
        <Bars {...KOLINTANG_ROWS_STEPS.diagonalBars} />
      </>
    ))
    .with(5, () => (
      <>
        <Frame />
        <Bars {...KOLINTANG_ROWS_STEPS.diagonalBars} />
        <OmaRow />
      </>
    ))
    .otherwise(() => (
      <>
        <Frame />
        <Bars {...KOLINTANG_ROWS_STEPS.clashingBars} />
        <OmaRow {...KOLINTANG_ROWS_STEPS.clashingRow} />
        <MalletsAndSlate />
      </>
    ));
}
