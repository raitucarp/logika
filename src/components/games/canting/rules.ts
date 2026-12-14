import { difference, every, filter, find, findIndex, flatMap, fromPairs, includes, isEqual, map, some, sortBy, uniq } from "lodash-es";
import { match } from "ts-pattern";
import type { ClueSpec, PairSpec } from "./types";

/**
 * Pure rules of the batik cloth. `Dots` maps every column to the rows that
 * hold a wax dot in it, so the cloth is the relation
 * R = {⟨x, y⟩ : y ∈ dots[x]} ⊆ A × B.
 */

export type Dots = Record<string, string[]>;

export const dotsOf = (cols: string[], pairs: PairSpec[] = []): Dots =>
  fromPairs(map(cols, (c) => [c, uniq(map(filter(pairs, ([x]) => x === c), 1))]));

export const pairsOf = (cols: string[], dots: Dots): PairSpec[] => flatMap(cols, (c) => map(dots[c] ?? [], (r): PairSpec => [c, r]));

/** A column that breaks the proposition: no dot (no value) or several (several values). */
export interface Fault {
  col: string;
  kind: "none" | "many";
  rows: string[];
}

export const faultsOf = (cols: string[], dots: Dots): Fault[] =>
  flatMap(cols, (col) => {
    const rows = dots[col] ?? [];
    return rows.length === 1 ? [] : [{ col, kind: rows.length === 0 ? ("none" as const) : ("many" as const), rows }];
  });

/** R is the graph of a function A → B iff every column holds exactly one dot. */
export const isGraph = (cols: string[], dots: Dots) => faultsOf(cols, dots).length === 0;

export const countIn = (cols: string[], dots: Dots, row: string) => filter(cols, (c) => includes(dots[c] ?? [], row)).length;

/** f[C] = {f(x) : x ∈ C}, in the order of the rows. */
export const imageOf = (dots: Dots, cols: string[], rowOrder: string[]) =>
  sortBy(uniq(flatMap(cols, (c) => dots[c] ?? [])), (r) => rowOrder.indexOf(r));

/** f↾C keeps the dots of the columns in C (and every row). */
export const restrictTo = (dots: Dots, keep: string[]): Dots => fromPairs(map(keep, (c) => [c, dots[c] ?? []]));

export type Status = "ok" | "open" | "bad";

/** An image clue f[C] = Y while painting: broken once a filled column of C leaves Y. */
function imageStatus(dots: Dots, cols: string[], rows: string[]): Status {
  const filled = filter(cols, (c) => (dots[c] ?? []).length > 0);
  if (some(filled, (c) => some(dots[c], (r) => !includes(rows, r)))) return "bad";
  if (filled.length < cols.length) return "open";
  return isEqual(sortBy(uniq(flatMap(cols, (c) => dots[c]))), sortBy(uniq(rows))) ? "ok" : "bad";
}

function valueStatus(dots: Dots, col: string, row: string): Status {
  const rows = dots[col] ?? [];
  if (rows.length === 0) return "open";
  return isEqual(rows, [row]) ? "ok" : "bad";
}

const allOf = (list: Status[]): Status => (includes(list, "bad") ? "bad" : every(list, (s) => s === "ok") ? "ok" : "open");

export const clueStatus = (clue: ClueSpec, dots: Dots, cols: string[]): Status =>
  match(clue)
    .with({ kind: "value" }, (c) => valueStatus(dots, c.col, c.row))
    .with({ kind: "image" }, (c) => imageStatus(dots, c.cols, c.rows))
    .with({ kind: "range" }, (c) => imageStatus(dots, cols, c.rows))
    .with({ kind: "restrict" }, (c) => allOf(map(c.pairs, ([x, y]) => valueStatus(dots, x, y))))
    .exhaustive();

/** A row's number at the edge: reached, still short, or over (short counts as broken once every column is filled). */
export function countStatus(cols: string[], dots: Dots, row: string, want: number): Status {
  const have = countIn(cols, dots, row);
  if (have > want) return "bad";
  if (have === want) return "ok";
  return every(cols, (c) => (dots[c] ?? []).length > 0) ? "bad" : "open";
}

/** Why a dyed cloth fails: an empty column, a row count, or a clue (first one found). */
export type Verdict =
  | { kind: "ok" }
  | { kind: "empty"; cols: string[] }
  | { kind: "count"; row: string; want: number; have: number }
  | { kind: "clue"; index: number };

export function judge(cols: string[], rows: string[], dots: Dots, counts: Record<string, number>, clues: ClueSpec[]): Verdict {
  const empty = filter(cols, (c) => (dots[c] ?? []).length === 0);
  if (empty.length) return { kind: "empty", cols: empty };
  const row = find(rows, (r) => r in counts && countIn(cols, dots, r) !== counts[r]);
  if (row !== undefined) return { kind: "count", row, want: counts[row], have: countIn(cols, dots, row) };
  const index = findIndex(clues, (c) => clueStatus(c, dots, cols) !== "ok");
  return index >= 0 ? { kind: "clue", index } : { kind: "ok" };
}

/** Rows the player marked against f[C]: missing rows and extra rows. */
export const imageDiff = (marked: string[], want: string[]) => ({ miss: difference(want, marked), extra: difference(marked, want) });

/** Three stars up to `limits[0]` faults, two up to `limits[1]`, else one. */
export const starsFor = (faults: number, limits: [number, number] = [0, 2]): 1 | 2 | 3 =>
  faults <= limits[0] ? 3 : faults <= limits[1] ? 2 : 1;
