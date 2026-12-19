import { filter, find, findIndex, includes, isEqual, join, map, range, take, times, uniqBy } from "lodash-es";
import type { CntHouse, CntList } from "@/data/schema/cantor-lab";

/** The guest lists of a kampung of n houses: grid[x][y] says whether house y is on the list g(x) of house x. */
export type Grid = boolean[][];
/** A group of houses (one possible guest list): place y says whether house y is in it. */
export type Members = boolean[];

export const emptyGrid = (n: number): Grid => times(n, () => times(n, () => false));

/** Every house invites only itself: g(x) = {x}, the injection x ↦ {x} of A into ℘(A). */
export const selfGrid = (n: number): Grid => times(n, (x) => times(n, (y) => x === y));

/** A kampung whose lists are drawn by coin tosses. */
export const randomGrid = (n: number, rnd: () => number = Math.random): Grid => times(n, () => times(n, () => rnd() < 0.5));

/** The same lists for a kampung of n houses (new houses start with an empty list and are on nobody's list). */
export const resizeGrid = (grid: Grid, n: number): Grid => times(n, (x) => times(n, (y) => grid[x]?.[y] ?? false));

/** Puts house y on the list of house x, or takes it off. */
export const toggleCell = (grid: Grid, x: number, y: number): Grid =>
  map(grid, (row, i) => (i === x ? map(row, (wasOn, j) => (j === y ? !wasOn : wasOn)) : row));

/** The list nobody holds: y is on it iff y is not on its own list, A̅ = {y ∈ A | y ∉ g(y)}. */
export const nobodysList = (grid: Grid): Members => map(grid, (row, y) => !row[y]);

/** The houses at which the list of house x and the group s disagree. */
export const differences = (grid: Grid, x: number, s: Members) => filter(range(grid.length), (y) => grid[x][y] !== s[y]);

/** The house holding exactly the group s, or −1 when no house does. */
export const holderOf = (grid: Grid, s: Members) => findIndex(grid, (row) => isEqual(row, s));

/** Whether every house invites only itself. */
export const isSelfGrid = (grid: Grid) => isEqual(grid, selfGrid(grid.length));

/** How many different lists the houses hold (at most n, though 2ⁿ lists are possible). */
export const distinctLists = (grid: Grid) => uniqBy(grid, (row) => join(map(row, Number), "")).length;

/** The houses in a group, as indices. */
export const memberIndices = (s: Members) => filter(range(s.length), (y) => s[y]);

/** Inline TeX of a group of houses by their short marks, `\{1, 3\}` or `\emptyset`. */
export const groupTex = (shorts: string[], s: Members) => {
  const m = memberIndices(s);
  return m.length === 0 ? "\\emptyset" : `\\{${join(map(m, (i) => shorts[i]), ", ")}\\}`;
};

/** Inline TeX of a few houses listed with commas, e.g. `1, 3`. */
export const placesTex = (shorts: string[], places: number[]) => join(map(places, (i) => shorts[i]), ", ");

/** The grid of JSON guest lists over the first n houses (houses beyond them are dropped). */
export function gridOf(houses: CntHouse[], n: number, lists: CntList[]): Grid {
  const ids = map(take(houses, n), "id");
  return map(ids, (x) => {
    const list = find(lists, { house: x });
    return map(ids, (y) => includes(list?.invites ?? [], y));
  });
}

/**
 * The running example of the topic (rakit, diagram, animation): the lane of Babe Sanip (b), Mpok Romlah (m)
 * and Bang Jali (j), with g(b) = {b, m}, g(m) = {j} and g(j) = {b, m, j}. Houses b and j are on their own
 * lists, so the list nobody holds is {m}.
 */
export const RUNNING_KAMPUNG: Grid = [
  [true, true, false],
  [false, false, true],
  [true, true, true],
];

/** Short marks of the running example's houses. */
export const RUNNING_SHORTS = ["b", "m", "j"];
