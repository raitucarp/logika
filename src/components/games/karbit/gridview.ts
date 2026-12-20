import { constant, map, times } from "lodash-es";
import { match } from "ts-pattern";
import { ruleBits } from "./rules";
import { gridRoundOf, type Expanded } from "./rounds";
import { listHead } from "./text";
import type { Labels, Rule, ListRow } from "./types";

interface CreateSolvedCellResult {
  text: string;
  look: "on" | "off";
  hasRing: boolean;
}

interface CreateBlankCellResult {
  text: string;
  look: "blank";
  hasRing: boolean;
}

interface WhenPolaInput {
  rule: Rule;
}

interface ListGrid {
  readonly mode: "daftar";
  readonly list: number;
  readonly row: number | null;
}

/**
 * What Kak Ros' board on the far bank shows for a round: the pattern she
 * sent, the pattern she records as the cannons fire, or the list of
 * patterns with its diagonal ringed and the flipped diagonal below.
 */

export type Look = "on" | "off" | "blank" | "bad";

export interface CellView {
  readonly text: string;
  readonly look: Look;
  /** A diagonal cell (row k, place k) of a list. */
  readonly hasRing: boolean;
}

export interface RowView {
  readonly head: string;
  readonly cells: CellView[];
  /** The row being fired now. */
  readonly isCurrent: boolean;
}

/** The volley in play: what fired, what is judged, and whether it is already clean. */
export interface Live {
  readonly fired: boolean[];
  readonly judged: boolean[];
  readonly isSolved: boolean;
}

const solvedCells = (bits: boolean[], ring = -1): CellView[] => {
  const createSolvedCell = (isOtherTrue: boolean, index: number): CreateSolvedCellResult => ({
    text: isOtherTrue ? "1" : "0",
    look: isOtherTrue ? "on" : "off",
    hasRing: index === ring,
  });
  return map(bits, createSolvedCell);
};

const blankCells = (width: number, ring = -1): CellView[] => {
  const createBlankCell = (index: number): CreateBlankCellResult => ({
    text: "",
    look: "blank",
    hasRing: index === ring,
  });
  return times(width, createBlankCell);
};

/** A row as it is being fired: fired cannons read 1, judged silent ones 0; mistakes show as "bad". */
const liveCells = (want: boolean[], live: Live, ring = -1): CellView[] => {
  const createLiveCell = (isOtherTrue: boolean, index: number): CellView => {
    const at = { hasRing: index === ring };
    if (live.fired[index]) return { text: "1", look: isOtherTrue ? "on" : "bad", ...at };
    if (live.judged[index]) return { text: "0", look: isOtherTrue ? "bad" : "off", ...at };
    return { text: "", look: "blank", ...at };
  };
  return map(want, createLiveCell);
};

export function gridRows(
  expanded: Expanded,
  labels: Labels,
  width: number,
  start: number,
  at: number,
  live: Live
): RowView[] {
  const { headRecord, headSent } = labels;
  const { rounds, lists } = expanded;
  const gridRound = gridRoundOf(rounds, at);
  const round = rounds[gridRound];
  if (!round || round.kind !== "salvo") return [];
  const isPlaying = gridRound === at && !live.isSolved;
  const record = (bits: boolean[], ring = -1) => (isPlaying ? liveCells(bits, live, ring) : solvedCells(bits, ring));
  const whenSatu = () => [{ head: headRecord, cells: record(round.want), isCurrent: true }];
  const whenPola = ({ rule }: WhenPolaInput) => [
    { head: headSent, cells: solvedCells(ruleBits(rule, width, start)), isCurrent: false },
    { head: headRecord, cells: record(round.want), isCurrent: true },
  ];
  const whenDaftar = (listGrid: ListGrid) => {
    const { row } = listGrid;
    const list = lists[listGrid.list];
    const isDiagonal = row === null;
    const createRow = ({ rule }: ListRow, index: number): RowView => {
      const bits = ruleBits(rule, width, start);
      const ring = isDiagonal ? index : -1;
      const whenRow = () => record(bits);
      const whenRowSolved = () => solvedCells(bits, ring);
      const otherwiseCells = () => blankCells(width, ring);
      const cells = match(index)
        .when(constant(index === row), whenRow)
        .when(constant(isDiagonal || index < (row ?? 0)), whenRowSolved)
        .otherwise(otherwiseCells);
      return { head: listHead(labels, list, index), cells, isCurrent: index === row };
    };
    const rows = map(list?.rows ?? [], createRow);
    const flip = {
      head: list?.diagonalHead ?? "",
      cells: isDiagonal ? record(round.want) : blankCells(width),
      isCurrent: isDiagonal,
    };
    return [...rows, flip];
  };
  return match(round.grid)
    .with({ mode: "satu" }, whenSatu)
    .with({ mode: "pola" }, whenPola)
    .with({ mode: "daftar" }, whenDaftar)
    .exhaustive();
}
