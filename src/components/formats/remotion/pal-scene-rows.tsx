"use client";

import React from "react";
import { flatMap, map, range, split, toNumber, trim } from "lodash-es";
import { grow } from "./prop-scene-kit-parts";
import { fill } from "../labs/inv-math";
import { codeOf, seatOf } from "../labs/pal-math";
import { HUE, MarkSvg, PAL_VIEW } from "./pal-scene-kit";
import { FULL_SIZE, type ActProps } from "./stage-kit";

const GRID = { x: 120, y: 84, w: 52, h: 34 };
const ROWS = 5;
const COLS = 6;

const pairOf = (raw: string | undefined, fallback: string) => {
  const [n, m] = map(split(raw ?? fallback, ","), (s) => toNumber(trim(s)));
  return { n, m };
};

const ROWS_SCENE = {
  columnText: { y: GRID.y - 34, textAnchor: "middle", fill: HUE.ink, fontSize: "15", fontWeight: "bold" },
  oddText: { y: GRID.y - 12, textAnchor: "middle", fill: HUE.gold, fontSize: "15", fontWeight: "bold" },
  rowMark: { x: GRID.x - 86, r: 8 },
  factorText: { x: GRID.x - 12, textAnchor: "end", fill: HUE.gold, fontSize: "16", fontWeight: "bold" },
  cellBox: { width: GRID.w - 4, height: GRID.h - 4, rx: "5", fill: "rgba(246,240,228,0.08)", stroke: HUE.muted },
  cellText: { textAnchor: "middle", fill: HUE.ink, fontSize: "16", fontWeight: "bold" },
  exampleText: { x: 500, fill: HUE.ink, fontSize: "18" },
  oddHeading: { x: GRID.x - 104, y: GRID.y - 12, fill: HUE.gold, fontSize: "13" },
  titleText: { x: 500, y: 70, fill: HUE.gold, fontSize: "20", fontWeight: "bold" },
  seatText: { x: 500, y: 108, fill: HUE.ink, fontSize: "19" },
  codeText: { x: 500, y: 142, fill: HUE.teal, fontSize: "19", fontWeight: "bold" },
} as const;

interface ColumnHeadsProps {
  readonly odds: number;
}

/** The column numbers m, and under them the odd numbers 2m + 1. */
function ColumnHeads({ odds }: ColumnHeadsProps) {
  const columnHeads = map(range(COLS), (m) => {
    const columnHeadKey = `h${m}`;
    const columnTextX = GRID.x + m * GRID.w + GRID.w / 2;
    const oddTextX = GRID.x + m * GRID.w + GRID.w / 2;
    return (
      <g key={columnHeadKey}>
        <text x={columnTextX} {...ROWS_SCENE.columnText}>
          {m}
        </text>
        <text x={oddTextX} {...ROWS_SCENE.oddText} opacity={odds}>
          {2 * m + 1}
        </text>
      </g>
    );
  });
  return <>{columnHeads}</>;
}

/** The clan of each row and its factor 2ⁿ. */
function RowHeads({ frame, t }: ActProps) {
  const rowHeads = map(range(ROWS), (n) => {
    const show = grow(frame, 6 + n * 7, 12 + n * 7);
    const y = GRID.y + n * GRID.h;
    const rowHeadKey = `r${n}`;
    const rowMarkY = y + GRID.h / 2;
    const factorTextY = y + 23;
    return (
      <g key={rowHeadKey} opacity={show}>
        <MarkSvg {...ROWS_SCENE.rowMark} y={rowMarkY} n={n} />
        <text {...ROWS_SCENE.factorText} y={factorTextY}>
          {fill(t.factorLine ?? "{{pow}} ×", { pow: 2 ** n })}
        </text>
      </g>
    );
  });
  return <>{rowHeads}</>;
}

/** Babak 2: row n of the array holds 2ⁿ times the odd numbers; so the seat is 2ⁿ(2m + 1), and minus one starts at 0. */
export function RowsScene({ frame, t }: ActProps) {
  const odds = grow(frame, 44, 54);
  const examples = [pairOf(t.exampleA, "1,2"), pairOf(t.exampleB, "2,6")];

  const productCells = flatMap(range(ROWS), (n) =>
    map(range(COLS), (m) => {
      const cellGroupKey = `${n}-${m}`;
      const cellGroupOpacity = grow(frame, 6 + n * 7 + m, 12 + n * 7 + m);
      const cellBox = { x: GRID.x + m * GRID.w + 2, y: GRID.y + n * GRID.h + 2 };
      const cellText = { x: GRID.x + m * GRID.w + GRID.w / 2, y: GRID.y + n * GRID.h + 23 };
      return (
        <g key={cellGroupKey} opacity={cellGroupOpacity}>
          <rect {...cellBox} {...ROWS_SCENE.cellBox} />
          <text {...cellText} {...ROWS_SCENE.cellText}>
            {seatOf({ n, m })}
          </text>
        </g>
      );
    }),
  );
  const exampleLines = map(examples, (p, i) => {
    const exampleText = { y: 190 + i * 34, opacity: grow(frame, 78 + i * 8, 84 + i * 8) };
    return (
      <text key={i} {...ROWS_SCENE.exampleText} {...exampleText}>
        {fill(t.exampleLine ?? "", { n: p.n, m: p.m, pow: 2 ** p.n, odd: 2 * p.m + 1, code: codeOf(p) })}
      </text>
    );
  });
  const titleTextOpacity = grow(frame, 56, 62);
  const seatTextOpacity = grow(frame, 60, 66);
  const codeTextOpacity = grow(frame, 68, 74);
  return (
    <svg viewBox={PAL_VIEW} style={FULL_SIZE}>
      <ColumnHeads odds={odds} />
      <text {...ROWS_SCENE.oddHeading} opacity={odds}>
        {t.oddHeader}
      </text>
      <RowHeads frame={frame} t={t} />
      {productCells}
      <text {...ROWS_SCENE.titleText} opacity={titleTextOpacity}>
        {t.rowsTitle}
      </text>
      <text {...ROWS_SCENE.seatText} opacity={seatTextOpacity}>
        {t.seatFormula}
      </text>
      <text {...ROWS_SCENE.codeText} opacity={codeTextOpacity}>
        {t.codeFormula}
      </text>
      {exampleLines}
    </svg>
  );
}
