import { filter, flatMap, fromPairs, includes, map, sortBy, uniq } from "lodash-es";
import type { PairSpecification } from "./types";

/**
 * Pure rules of the batik cloth. `Dots` maps every column to the rows that
 * hold a wax dot in it, so the cloth is the relation
 * R = {⟨x, y⟩ : y ∈ dots[x]} ⊆ A × B.
 */
export type Dots = Record<string, string[]>;

export const dotsOf = (columns: string[], pairs: PairSpecification[] = []): Dots => {
  const createColumnEntry = (column: string): [string, string[]] => {
    const isPairOfColumn = ([x]: PairSpecification) => x === column;
    return [column, uniq(map(filter(pairs, isPairOfColumn), 1))];
  };
  return fromPairs(map(columns, createColumnEntry));
};

export const pairsOf = (columns: string[], dots: Dots): PairSpecification[] => {
  const createPair = (column: string) => {
    const createDotPair = (row: string): PairSpecification => [column, row];
    return map(dots[column] ?? [], createDotPair);
  };
  return flatMap(columns, createPair);
};

/** A column that breaks the proposition: no dot (no value) or several (several values). */
export interface Fault {
  readonly column: string;
  readonly kind: "none" | "many";
  readonly rows: string[];
}

export const faultsOf = (columns: string[], dots: Dots): Fault[] => {
  const createFault = (column: string) => {
    const rows = dots[column] ?? [];
    return rows.length === 1 ? [] : [{ column, kind: rows.length === 0 ? ("none" as const) : ("many" as const), rows }];
  };
  return flatMap(columns, createFault);
};

/** R is the graph of a function A → B iff every column holds exactly one dot. */
export const isGraph = (columns: string[], dots: Dots) => faultsOf(columns, dots).length === 0;

export const countIn = (columns: string[], dots: Dots, row: string) => {
  const hasDotInRow = (column: string) => includes(dots[column] ?? [], row);
  return filter(columns, hasDotInRow).length;
};

/** f[C] = {f(x) : x ∈ C}, in the order of the rows. */
export const imageOf = (dots: Dots, columns: string[], rowOrder: string[]) => {
  const readColumnDots = (column: string) => dots[column] ?? [];
  const readIndex = (row: string) => rowOrder.indexOf(row);
  return sortBy(uniq(flatMap(columns, readColumnDots)), readIndex);
};

/** f↾C keeps the dots of the columns in C (and every row). */
export const restrictTo = (dots: Dots, keep: string[]): Dots => {
  const keepColumnDots = (column: string): [string, string[]] => [column, dots[column] ?? []];
  return fromPairs(map(keep, keepColumnDots));
};
