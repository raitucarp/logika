import React from "react";
import { join, map, range } from "lodash-es";
import { match } from "ts-pattern";
import { BEATS, SONGS, TUNE, TUNE_SET } from "@/components/assembly3d/sculpt-kolintang-example";
import type { DiagramStepProps } from "./diagram-step";
import { INK, NO_OUTLINE } from "./inks";
import { STRUCK, X0, cellWidth, cellHeight, OMA_Y, boxX, by, Number, Frame, Bars } from "./kolintang-rows-parts";

const OMA_ROW = {
  omaBar: { y: OMA_Y + 0.3, width: cellWidth - 1.6, height: cellHeight - 2, rx: 0.8, strokeWidth: "1.1" },
  unknownBeat: { y: OMA_Y + 4, content: "?", size: 3.4 },
  rowLabel: { x: X0 - 6, y: OMA_Y + 4, content: "s̄", color: INK.secondary, size: 3.6 },
} as const;

interface OmaRowProps {
  readonly isClashing?: boolean;
}

/** Oma Tine's row: the flipped diagonal on beats 1 … 6, question marks where the book has no song yet. */
function OmaRow({ isClashing }: OmaRowProps) {
  const createOmaBar = (beat: number) => {
    const isKnown = beat <= SONGS;
    const omaFill = TUNE[beat - 1] === 1 ? STRUCK : "none";
    const omaStroke = isClashing ? INK.primary : INK.secondary;
    const omaBarX = boxX(beat) + 0.4;
    const unknownBeatX = boxX(beat) + cellWidth / 2 - 0.6;
    return isKnown ? (
      <rect key={beat} x={omaBarX} {...OMA_ROW.omaBar} fill={omaFill} stroke={omaStroke} />
    ) : (
      <Number key={beat} x={unknownBeatX} {...OMA_ROW.unknownBeat} />
    );
  };
  const omaBars = map(range(1, BEATS + 1), createOmaBar);
  return (
    <>
      <Number {...OMA_ROW.rowLabel} />
      {omaBars}
    </>
  );
}

const MALLETS_AND_SLATE = {
  handle: { stroke: INK.soft, strokeWidth: "1" },
  malletHead: { r: 2, fill: INK.primary, stroke: NO_OUTLINE },
  clashLine: { stroke: INK.primary, strokeWidth: "0.35", strokeDasharray: "0.8 0.8", opacity: 0.8 },
  slate: { x: 88, y: 14, width: 28, height: 22, rx: 1.5, stroke: INK.soft, strokeWidth: "1" },
  slateTitle: { x: 102, y: 23, content: "Z̄ =", size: 4, color: INK.secondary },
  slateSet: { x: 102, y: 31, content: `{${join(TUNE_SET, ", ")}, …}`, size: 3.8, color: INK.secondary },
} as const;

const renderMallet = (malletIndex: number) => {
  const handlePath = `M${92 + malletIndex * 6} ${66 - malletIndex * 2} L${104 + malletIndex * 6} ${48 - malletIndex * 2}`;
  const malletHead = { cx: 92 + malletIndex * 6, cy: 66 - malletIndex * 2 };
  return (
    <g key={malletIndex}>
      <path d={handlePath} {...MALLETS_AND_SLATE.handle} />
      <circle {...malletHead} {...MALLETS_AND_SLATE.malletHead} />
    </g>
  );
};
const renderClashLine = (song: number) => {
  const clashLinePath = `M${boxX(song) + cellWidth / 2 - 0.6} ${by(song) + cellHeight - 0.8} L${boxX(song) + cellWidth / 2 - 0.6} ${OMA_Y}`;
  return <path key={song} d={clashLinePath} {...MALLETS_AND_SLATE.clashLine} />;
};

/** Step 6 · Oma's two mallets and the slate with the same tune read as a set of beats. */
function MalletsAndSlate() {
  const mallets = map([0, 1], renderMallet);
  const clashLines = map(range(1, SONGS + 1), renderClashLine);
  return (
    <>
      {mallets}
      <rect {...MALLETS_AND_SLATE.slate} />
      <Number {...MALLETS_AND_SLATE.slateTitle} />
      <Number {...MALLETS_AND_SLATE.slateSet} />
      {clashLines}
    </>
  );
}

const diagonal = (song: number, beat: number) => (song === beat ? INK.gold : null);

const clash = (song: number, beat: number) => (song === beat ? INK.primary : null);

const KOLINTANG_ROWS_STEPS = {
  plainBars: { isPainted: false },
  paintedBars: { isPainted: true },
  diagonalBars: { isPainted: true, ring: diagonal },
  clashingBars: { isPainted: true, ring: clash },
  clashingRow: { isClashing: true },
} as const;

const whenOne = () => <Frame />;
const whenTwo = () => (
  <>
    <Frame />
    <Bars {...KOLINTANG_ROWS_STEPS.plainBars} />
  </>
);
const whenThree = () => (
  <>
    <Frame />
    <Bars {...KOLINTANG_ROWS_STEPS.paintedBars} />
  </>
);
const whenFour = () => (
  <>
    <Frame />
    <Bars {...KOLINTANG_ROWS_STEPS.diagonalBars} />
  </>
);
const whenFive = () => (
  <>
    <Frame />
    <Bars {...KOLINTANG_ROWS_STEPS.diagonalBars} />
    <OmaRow />
  </>
);
const otherwiseMalletsAndSlate = () => (
  <>
    <Frame />
    <Bars {...KOLINTANG_ROWS_STEPS.clashingBars} />
    <OmaRow {...KOLINTANG_ROWS_STEPS.clashingRow} />
    <MalletsAndSlate />
  </>
);

export function KolintangRowsDiagram({ stepNumber }: DiagramStepProps) {
  return match(stepNumber)
    .with(1, whenOne)
    .with(2, whenTwo)
    .with(3, whenThree)
    .with(4, whenFour)
    .with(5, whenFive)
    .otherwise(otherwiseMalletsAndSlate);
}
