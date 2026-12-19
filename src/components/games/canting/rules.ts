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
  fromPairs(map(cols, (col) => [col, uniq(map(filter(pairs, ([x]) => x === col), 1))]));

export const pairsOf = (cols: string[], dots: Dots): PairSpec[] => flatMap(cols, (col) => map(dots[col] ?? [], (r): PairSpec => [col, r]));

/** A column that breaks the proposition: no dot (no value) or several (several values). */
export interface Fault {
  readonly col: string;
  readonly kind: "none" | "many";
  readonly rows: string[];
}

export const faultsOf = (cols: string[], dots: Dots): Fault[] =>
  flatMap(cols, (col) => {
    const rows = dots[col] ?? [];
    return rows.length === 1 ? [] : [{ col, kind: rows.length === 0 ? ("none" as const) : ("many" as const), rows }];
  });

/** R is the graph of a function A → B iff every column holds exactly one dot. */
export const isGraph = (cols: string[], dots: Dots) => faultsOf(cols, dots).length === 0;

export const countIn = (cols: string[], dots: Dots, row: string) => filter(cols, (col) => includes(dots[col] ?? [], row)).length;

/** f[C] = {f(x) : x ∈ C}, in the order of the rows. */
export const imageOf = (dots: Dots, cols: string[], rowOrder: string[]) =>
  sortBy(uniq(flatMap(cols, (col) => dots[col] ?? [])), (r) => rowOrder.indexOf(r));

/** f↾C keeps the dots of the columns in C (and every row). */
export const restrictTo = (dots: Dots, keep: string[]): Dots => fromPairs(map(keep, (c) => [c, dots[c] ?? []]));

export type Status = "ok" | "open" | "bad";

/** An image clue f[C] = Y while painting: broken once a filled column of C leaves Y. */
function imageStatus(dots: Dots, cols: string[], rows: string[]): Status {
  const filled = filter(cols, (col) => (dots[col] ?? []).length > 0);
  if (some(filled, (c) => some(dots[c], (r) => !includes(rows, r)))) return "bad";
  if (filled.length < cols.length) return "open";
  return isEqual(sortBy(uniq(flatMap(cols, (col) => dots[col]))), sortBy(uniq(rows))) ? "ok" : "bad";
}

function valueStatus(dots: Dots, col: string, row: string): Status {
  const rows = dots[col] ?? [];
  if (rows.length === 0) return "open";
  return isEqual(rows, [row]) ? "ok" : "bad";
}

const allOf = (list: Status[]): Status => match(list)
  .when(() => includes(list, "bad"), () => "bad" as const)
  .when(() => every(list, (status) => status === "ok"), () => "ok" as const)
  .otherwise(() => "open" as const);

export const clueStatus = (clue: ClueSpec, dots: Dots, cols: string[]): Status =>
  match(clue)
    .with({ kind: "value" }, ({ col, row }) => valueStatus(dots, col, row))
    .with({ kind: "image" }, ({ cols, rows }) => imageStatus(dots, cols, rows))
    .with({ kind: "range" }, ({ rows }) => imageStatus(dots, cols, rows))
    .with({ kind: "restrict" }, ({ pairs }) => allOf(map(pairs, ([x, y]) => valueStatus(dots, x, y))))
    .exhaustive();

/** A row's number at the edge: reached, still short, or over (short counts as broken once every column is filled). */
export function countStatus(cols: string[], dots: Dots, row: string, want: number): Status {
  const have = countIn(cols, dots, row);
  if (have > want) return "bad";
  if (have === want) return "ok";
  return every(cols, (col) => (dots[col] ?? []).length > 0) ? "bad" : "open";
}

/** Why a dyed cloth fails: an empty column, a row count, or a clue (first one found). */
export type Verdict =
  | { readonly kind: "ok" }
  | { readonly kind: "empty"; readonly cols: string[] }
  | { readonly kind: "count"; readonly row: string; readonly want: number; readonly have: number }
  | { readonly kind: "clue"; readonly index: number };

export function judge(cols: string[], rows: string[], dots: Dots, counts: Record<string, number>, clues: ClueSpec[]): Verdict {
  const empty = filter(cols, (col) => (dots[col] ?? []).length === 0);
  if (empty.length) return { kind: "empty", cols: empty };
  const row = find(rows, (row) => row in counts && countIn(cols, dots, row) !== counts[row]);
  if (row !== undefined) return { kind: "count", row, want: counts[row], have: countIn(cols, dots, row) };
  const index = findIndex(clues, (clue) => clueStatus(clue, dots, cols) !== "ok");
  return index >= 0 ? { kind: "clue", index } : { kind: "ok" };
}

/** Rows the player marked against f[C]: missing rows and extra rows. */
export const imageDiff = (marked: string[], want: string[]) => ({ miss: difference(want, marked), extra: difference(marked, want) });

/** Three stars up to `limits[0]` faults, two up to `limits[1]`, else one. */
export const starsFor = (faults: number, limits: [number, number] = [0, 2]): 1 | 2 | 3 =>
  match(faults)
    .returnType<1 | 2 | 3>()
    .when(() => faults <= limits[0], () => 3)
    .when(() => faults <= limits[1], () => 2)
    .otherwise(() => 1);
