import { flatMap, map, range, some } from "lodash-es";
import { match } from "ts-pattern";
import type { Matrix } from "./rules";
import type { Clue } from "./types";

interface WhenUndangInput {
  x: number;
  y: number;
  isMember: boolean;
}

interface ListClue {
  x: number;
}

/**
 * Pure deduction of the diagonal. A diagonal d says, for every house x,
 * whether x is on its own list. A diagonal is feasible when some guest
 * lists fit it, the known cells and every clue: lists tied by "sama" are
 * one list, a count must fit between the sure and the possible members,
 * and the riddles speak about d directly. A house is forced when every
 * feasible diagonal agrees on it.
 */
export type Known = (boolean | null)[][];

export type Cell = [number, number, boolean];

const whenUndang = ({ x, y, isMember }: WhenUndangInput): Cell[] => [[x, y, isMember]];

const otherwiseNoCells = () => [];

/** Cells a clue shows on the board when it is open. */
export const cellsOf = (clue: Clue, truth: Matrix): Cell[] => {
  const whenDaftar = (listClue: ListClue) => {
    const createListCell = (y: number): Cell => [listClue.x, y, !!truth[listClue.x]?.[y]];
    return map(range(truth.length), createListCell);
  };
  return match(clue)
    .with({ kind: "undang" }, whenUndang)
    .with({ kind: "daftar" }, whenDaftar)
    .otherwise(otherwiseNoCells);
};

/** The board's knowledge: open lists plus the cells of open clues. */
export function knownFrom(truth: Matrix, open: number[], clues: Clue[]): Known {
  const length = truth.length;
  const readOpenListCells = (x: number) => cellsOf({ kind: "daftar", x }, truth);
  const readClueCells = (clue: Clue) => cellsOf(clue, truth);
  const cells = [...flatMap(open, readOpenListCells), ...flatMap(clues, readClueCells)];
  const createKnownRow = (x: number) => {
    const readKnownCell = (y: number) => {
      const isCellAt = ([first, second]: Cell) => first === x && second === y;
      return some(cells, isCellAt) ? !!truth[x]?.[y] : null;
    };
    return map(range(length), readKnownCell);
  };
  return map(range(length), createKnownRow);
}
