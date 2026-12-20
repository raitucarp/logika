import { constant, filter, find, findIndex, includes, isEqual, join, map, range, take, times, uniqBy } from "lodash-es";
import type { CountHouse, CountList } from "@/data/schema/cantor-lab";

/** The guest lists of a kampung of n houses: grid[x][y] says whether house y is on the list g(x) of house x. */
export type Grid = boolean[][];
/** A group of houses (one possible guest list): place y says whether house y is in it. */
export type Members = boolean[];

export const emptyGrid = (houseCount: number): Grid => {
  const createEmptyList = () => times(houseCount, constant(false));
  return times(houseCount, createEmptyList);
};

/** Every house invites only itself: g(x) = {x}, the injection x ↦ {x} of A into ℘(A). */
export const selfGrid = (houseCount: number): Grid => {
  const createSelfList = (x: number) => {
    const isSameHouse = (y: number) => x === y;
    return times(houseCount, isSameHouse);
  };
  return times(houseCount, createSelfList);
};

type RandomFunction = () => number;

/** A kampung whose lists are drawn by coin tosses. */
export const randomGrid = (houseCount: number, random: RandomFunction = Math.random): Grid => {
  const createRandomList = () => {
    const tossCoin = () => random() < 0.5;
    return times(houseCount, tossCoin);
  };
  return times(houseCount, createRandomList);
};

/** The same lists for a kampung of n houses (new houses start with an empty list and are on nobody's list). */
export const resizeGrid = (grid: Grid, houseCount: number): Grid => {
  const resizeList = (x: number) => {
    const keepInvitation = (y: number) => grid[x]?.[y] ?? false;
    return times(houseCount, keepInvitation);
  };
  return times(houseCount, resizeList);
};

/** Puts house y on the list of house x, or takes it off. */
export const toggleCell = (grid: Grid, x: number, y: number): Grid => {
  const toggleInRow = (row: boolean[], index: number) => {
    const toggleInvitation = (wasOn: boolean, index: number) => (index === y ? !wasOn : wasOn);
    return index === x ? map(row, toggleInvitation) : row;
  };
  return map(grid, toggleInRow);
};

const isNotOnOwnList = (row: boolean[], y: number) => !row[y];

/** The list nobody holds: y is on it iff y is not on its own list, A̅ = {y ∈ A | y ∉ g(y)}. */
export const nobodysList = (grid: Grid): Members => map(grid, isNotOnOwnList);

/** The houses at which the list of house x and the group s disagree. */
export const differences = (grid: Grid, x: number, members: Members) => {
  const disagreesAtHouse = (y: number) => grid[x][y] !== members[y];
  return filter(range(grid.length), disagreesAtHouse);
};

/** The house holding exactly the group s, or −1 when no house does. */
export const holderOf = (grid: Grid, members: Members) => {
  const isEqualCandidate = (row: boolean[]) => isEqual(row, members);
  return findIndex(grid, isEqualCandidate);
};

/** Whether every house invites only itself. */
export const isSelfGrid = (grid: Grid) => isEqual(grid, selfGrid(grid.length));

const readJoin = (row: boolean[]) => join(map(row, Number), "");

/** How many different lists the houses hold (at most n, though 2ⁿ lists are possible). */
export const distinctLists = (grid: Grid) => uniqBy(grid, readJoin).length;

/** The houses in a group, as indices. */
export const memberIndices = (members: Members) => {
  const isMemberPlace = (y: number) => members[y];
  return filter(range(members.length), isMemberPlace);
};

/** Inline TeX of a group of houses by their short marks, `\{1, 3\}` or `\emptyset`. */
export const groupTex = (shorts: string[], members: Members) => {
  const places = memberIndices(members);
  const readShortMark = (place: number) => shorts[place];
  return places.length === 0 ? "\\emptyset" : `\\{${join(map(places, readShortMark), ", ")}\\}`;
};

/** Inline TeX of a few houses listed with commas, e.g. `1, 3`. */
export const placesTex = (shorts: string[], places: number[]) => {
  const readShortMark = (place: number) => shorts[place];
  return join(map(places, readShortMark), ", ");
};

/** The grid of JSON guest lists over the first n houses (houses beyond them are dropped). */
export function gridOf(houses: CountHouse[], houseCount: number, lists: CountList[]): Grid {
  const ids = map(take(houses, houseCount), "id");
  const createGridRow = (x: string) => {
    const list = find(lists, { house: x });
    const isInvited = (y: string) => includes(list?.invites ?? [], y);
    return map(ids, isInvited);
  };
  return map(ids, createGridRow);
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
