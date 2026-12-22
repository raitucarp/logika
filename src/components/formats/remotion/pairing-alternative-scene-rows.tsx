"use client";

import { flatMap, map, range } from "lodash-es";
import { grow } from "./prop-scene-kit-parts";
import { fill } from "../labs/inverse-math-text";
import { codeOf, seatOf } from "../labs/pairing-alternative-math";
import { HUE, MarkSvg, PAIRING_ALTERNATIVE_VIEW } from "./pairing-alternative-scene-kit";
import { FULL_SIZE, type ActionProps } from "./stage-kit";
import { ColumnHeadsProps, Pair, pairOf } from "./pairing-alternative-scene-rows-types";
import * as Drawing from "@/components/ui/Drawing";

const GRID = { x: 120, y: 84, width: 52, height: 34 };
const ROWS = 5;
const COLUMNS = 6;

const ROWS_SCENE = {
  columnText: { y: GRID.y - 34, textAnchor: "middle", fill: HUE.ink, fontSize: "15", fontWeight: "bold" },
  oddText: { y: GRID.y - 12, textAnchor: "middle", fill: HUE.gold, fontSize: "15", fontWeight: "bold" },
  rowMark: { x: GRID.x - 86, radius: 8 },
  factorText: { x: GRID.x - 12, textAnchor: "end", fill: HUE.gold, fontSize: "16", fontWeight: "bold" },
  cellBox: {
    width: GRID.width - 4,
    height: GRID.height - 4,
    rx: "5",
    fill: "rgba(246,240,228,0.08)",
    stroke: HUE.muted,
  },
  cellText: { textAnchor: "middle", fill: HUE.ink, fontSize: "16", fontWeight: "bold" },
  exampleText: { x: 500, fill: HUE.ink, fontSize: "18" },
  oddHeading: { x: GRID.x - 104, y: GRID.y - 12, fill: HUE.gold, fontSize: "13" },
  titleText: { x: 500, y: 70, fill: HUE.gold, fontSize: "20", fontWeight: "bold" },
  seatText: { x: 500, y: 108, fill: HUE.ink, fontSize: "19" },
  codeText: { x: 500, y: 142, fill: HUE.teal, fontSize: "19", fontWeight: "bold" },
} as const;

/** The column numbers m, and under them the odd numbers 2m + 1. */
function ColumnHeads({ odds }: ColumnHeadsProps) {
  const renderColumnHead = (index: number) => {
    const columnHeadKey = `h${index}`;
    const columnTextX = GRID.x + index * GRID.width + GRID.width / 2;
    const oddTextX = GRID.x + index * GRID.width + GRID.width / 2;
    return (
      <g key={columnHeadKey}>
        <text x={columnTextX} {...ROWS_SCENE.columnText}>
          {index}
        </text>
        <text x={oddTextX} {...ROWS_SCENE.oddText} opacity={odds}>
          {2 * index + 1}
        </text>
      </g>
    );
  };
  const columnHeads = map(range(COLUMNS), renderColumnHead);
  return <>{columnHeads}</>;
}

/** The clan of each row and its factor 2ⁿ. */
function RowHeads({ frame, labels }: ActionProps) {
  const renderRowHead = (row: number) => {
    const show = grow(frame, 6 + row * 7, 12 + row * 7);
    const y = GRID.y + row * GRID.height;
    const rowHeadKey = `r${row}`;
    const rowMarkY = y + GRID.height / 2;
    const factorTextY = y + 23;
    return (
      <g key={rowHeadKey} opacity={show}>
        <MarkSvg {...ROWS_SCENE.rowMark} y={rowMarkY} clan={row} />
        <text {...ROWS_SCENE.factorText} y={factorTextY}>
          {fill(labels.factorLine ?? "{{pow}} ×", { pow: 2 ** row })}
        </text>
      </g>
    );
  };
  const rowHeads = map(range(ROWS), renderRowHead);
  return <>{rowHeads}</>;
}

/** Babak 2: row n of the array holds 2ⁿ times the odd numbers; so the seat is 2ⁿ(2m + 1), and minus one starts at 0. */
export function RowsScene({ frame, labels }: ActionProps) {
  const odds = grow(frame, 44, 54);
  const examples = [pairOf(labels.exampleA, "1,2"), pairOf(labels.exampleB, "2,6")];
  const createProductCell = (row: number) => {
    const renderIndex = (index: number) => {
      const cellGroupKey = `${row}-${index}`;
      const cellGroupOpacity = grow(frame, 6 + row * 7 + index, 12 + row * 7 + index);
      const cellBox = { x: GRID.x + index * GRID.width + 2, y: GRID.y + row * GRID.height + 2 };
      const cellText = { x: GRID.x + index * GRID.width + GRID.width / 2, y: GRID.y + row * GRID.height + 23 };
      return (
        <Drawing.Group key={cellGroupKey} opacity={cellGroupOpacity}>
          <Drawing.Rectangle {...cellBox} {...ROWS_SCENE.cellBox} />
          <Drawing.Text {...cellText} {...ROWS_SCENE.cellText}>
            {seatOf({ first: row, second: index })}
          </Drawing.Text>
        </Drawing.Group>
      );
    };
    return map(range(COLUMNS), renderIndex);
  };

  const productCells = flatMap(range(ROWS), createProductCell);
  const renderExampleLine = (example: Pair, index: number) => {
    const exampleText = { y: 190 + index * 34, opacity: grow(frame, 78 + index * 8, 84 + index * 8) };
    return (
      <Drawing.Text key={index} {...ROWS_SCENE.exampleText} {...exampleText}>
        {fill(labels.exampleLine ?? "", {
          n: example.first,
          m: example.second,
          pow: 2 ** example.first,
          odd: 2 * example.second + 1,
          code: codeOf(example),
        })}
      </Drawing.Text>
    );
  };
  const exampleLines = map(examples, renderExampleLine);
  const titleTextOpacity = grow(frame, 56, 62);
  const seatTextOpacity = grow(frame, 60, 66);
  const codeTextOpacity = grow(frame, 68, 74);
  return (
    <Drawing.Canvas viewBox={PAIRING_ALTERNATIVE_VIEW} style={FULL_SIZE}>
      <ColumnHeads odds={odds} />
      <Drawing.Text {...ROWS_SCENE.oddHeading} opacity={odds}>
        {labels.oddHeader}
      </Drawing.Text>
      <RowHeads frame={frame} labels={labels} />
      {productCells}
      <Drawing.Text {...ROWS_SCENE.titleText} opacity={titleTextOpacity}>
        {labels.rowsTitle}
      </Drawing.Text>
      <Drawing.Text {...ROWS_SCENE.seatText} opacity={seatTextOpacity}>
        {labels.seatFormula}
      </Drawing.Text>
      <Drawing.Text {...ROWS_SCENE.codeText} opacity={codeTextOpacity}>
        {labels.codeFormula}
      </Drawing.Text>
      {exampleLines}
    </Drawing.Canvas>
  );
}
