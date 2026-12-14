import { every, filter, flatMap, groupBy, includes, isEqual, map, range, reduce, some, sumBy, uniq, values } from "lodash-es";
import { match } from "ts-pattern";
import type { Matrix } from "./rules";
import type { Clue, ClueCard } from "./types";

/**
 * Pure deduction of the diagonal. A diagonal d says, for every house x,
 * whether x is on its own list. A diagonal is feasible when some guest
 * lists fit it, the known cells and every clue: lists tied by "sama" are
 * one list, a count must fit between the sure and the possible members,
 * and the riddles speak about d directly. A house is forced when every
 * feasible diagonal agrees on it.
 */

export type Known = (boolean | null)[][];
type Cell = [number, number, boolean];

/** Cells a clue shows on the board when it is open. */
export const cellsOf = (clue: Clue, truth: Matrix): Cell[] =>
  match(clue)
    .with({ kind: "undang" }, (c): Cell[] => [[c.x, c.y, c.v]])
    .with({ kind: "daftar" }, (c) => map(range(truth.length), (y): Cell => [c.x, y, !!truth[c.x]?.[y]]))
    .otherwise(() => []);

/** The board's knowledge: open lists plus the cells of open clues. */
export function knownFrom(truth: Matrix, open: number[], clues: Clue[]): Known {
  const n = truth.length;
  const cells = [...flatMap(open, (x) => cellsOf({ kind: "daftar", x }, truth)), ...flatMap(clues, (c) => cellsOf(c, truth))];
  return map(range(n), (x) => map(range(n), (y) => (some(cells, ([a, b]) => a === x && b === y) ? !!truth[x]?.[y] : null)));
}

/** Lists tied together by "sama" clues: house → group label. */
function groupsOf(n: number, clues: Clue[]) {
  return reduce(
    clues,
    (g: number[], c) => (c.kind === "sama" ? map(g, (v) => (v === g[c.y] ? g[c.x] : v)) : g),
    range(n)
  );
}

const riddleHolds = (c: Clue, d: boolean[]) =>
  match(c)
    .with({ kind: "jika" }, (r) => d[r.a] !== r.va || d[r.b] === r.vb)
    .with({ kind: "satu" }, (r) => d[r.a] !== d[r.b])
    .with({ kind: "diri" }, (r) => sumBy(d, (v) => (v ? 1 : 0)) === r.k)
    .otherwise(() => true);

/** Can the houses of one group share a single list that fits d, the known cells and the counts? */
function groupFits(members: number[], n: number, known: Known, clues: Clue[], d: boolean[]) {
  const facts: Cell[] = [
    ...flatMap(members, (x) => flatMap(range(n), (y): Cell[] => (known[x]?.[y] === null || known[x]?.[y] === undefined ? [] : [[x, y, !!known[x]?.[y]]]))),
    ...map(members, (x): Cell => [x, x, d[x]]),
  ];
  const byCol = groupBy(facts, ([, y]) => y);
  if (some(values(byCol), (fs) => uniq(map(fs, ([, , v]) => v)).length > 1)) return false;
  const sure = filter(values(byCol), (fs) => fs[0][2]).length;
  const open = n - values(byCol).length;
  const counts = map(filter(clues, (c) => c.kind === "jumlah" && includes(members, c.x)), (c) => (c.kind === "jumlah" ? c.k : 0));
  return every(counts, (k) => k >= sure && k <= sure + open);
}

/** Every diagonal that fits the clues, the known cells and the houses already decided. */
export function feasible(n: number, clues: Clue[], known: Known, fixed: (boolean | null)[]): boolean[][] {
  const groups = groupsOf(n, clues);
  const members = map(uniq(groups), (g) => filter(range(n), (x) => groups[x] === g));
  const all = map(range(2 ** n), (mask) => map(range(n), (i) => ((mask >> i) & 1) === 1));
  return filter(
    all,
    (d) =>
      every(range(n), (x) => fixed[x] === null || fixed[x] === undefined || fixed[x] === d[x]) &&
      every(clues, (c) => riddleHolds(c, d)) &&
      every(members, (ms) => groupFits(ms, n, known, clues, d))
  );
}

/** For every house: the value all feasible diagonals agree on, or null. */
export function forced(n: number, clues: Clue[], known: Known, fixed: (boolean | null)[]): (boolean | null)[] {
  const ds = feasible(n, clues, known, fixed);
  return map(range(n), (x) => (ds.length > 0 && every(ds, (d) => d[x] === ds[0][x]) ? ds[0][x] : null));
}

/** Clues open to the player: the free ones and the opened seals. */
export const openClues = (cards: ClueCard[], opened: number[]) => filter(cards, (c, i) => !c.sealed || includes(opened, i));

/** Does this set of open clues settle the whole diagonal (to the truth)? */
export function settles(truth: Matrix, open: number[], clues: Clue[]) {
  const n = truth.length;
  const ds = feasible(n, clues, knownFrom(truth, open, clues), map(range(n), () => null));
  return ds.length === 1 && isEqual(ds[0], map(range(n), (x) => !!truth[x]?.[x]));
}

/** The fewest seals that settle the diagonal (the par of a step). */
export function parOf(truth: Matrix, open: number[], cards: ClueCard[]) {
  const sealed = filter(range(cards.length), (i) => !!cards[i]?.sealed);
  const picks = map(range(2 ** sealed.length), (mask) => filter(sealed, (_, j) => ((mask >> j) & 1) === 1));
  const good = filter(picks, (p) => settles(truth, open, openClues(cards, p)));
  return good.length === 0 ? sealed.length : Math.min(...map(good, "length"));
}
