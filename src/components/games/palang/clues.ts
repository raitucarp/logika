import {
  constant,
  every,
  filter,
  flatMap,
  groupBy,
  includes,
  isEqual,
  map,
  range,
  reduce,
  some,
  uniq,
  values,
} from "lodash-es";
import type { Matrix } from "./rules";
import type { Clue, ClueCard } from "./types";
import { Cell, Known, knownFrom } from "./clue-cells";
import { riddleHolds } from "./riddle-rules";

/** Lists tied together by "sama" clues: house → group label. */
function groupsOf(houseCount: number, clues: Clue[]) {
  const mergeLinkedGroups = (groupLabels: number[], clue: Clue) => {
    if (clue.kind !== "sama") return groupLabels;
    const relabelLinkedHouse = (groupLabel: number) =>
      groupLabel === groupLabels[clue.y] ? groupLabels[clue.x] : groupLabel;
    return map(groupLabels, relabelLinkedHouse);
  };
  return reduce(clues, mergeLinkedGroups, range(houseCount));
}

const readFactY = ([, y]: Cell) => y;
const readIsMember = ([, , isMember]: Cell) => isMember;
const isLengthAboveOne = (columnFacts: Cell[]) => uniq(map(columnFacts, readIsMember)).length > 1;
const isColumnMember = (columnFacts: Cell[]) => columnFacts[0][2];

/** Can the houses of one group share a single list that fits d, the known cells and the counts? */
function groupFits(members: number[], houseCount: number, known: Known, clues: Clue[], diagonal: boolean[]) {
  const listKnownFacts = (x: number) => {
    const readKnownFact = (y: number): Cell[] =>
      known[x]?.[y] === null || known[x]?.[y] === undefined ? [] : [[x, y, !!known[x]?.[y]]];
    return flatMap(range(houseCount), readKnownFact);
  };
  const createDiagonalFact = (x: number): Cell => [x, x, diagonal[x]];
  const facts: Cell[] = [...flatMap(members, listKnownFacts), ...map(members, createDiagonalFact)];
  const byColumn = groupBy(facts, readFactY);
  if (some(values(byColumn), isLengthAboveOne)) return false;
  const sure = filter(values(byColumn), isColumnMember).length;
  const open = houseCount - values(byColumn).length;
  const isMemberCountClue = (clue: Clue) => clue.kind === "jumlah" && includes(members, clue.x);
  const readMemberCount = (clue: Clue) => (clue.kind === "jumlah" ? clue.memberCount : 0);
  const counts = map(filter(clues, isMemberCountClue), readMemberCount);
  const isCountReachable = (count: number) => count >= sure && count <= sure + open;
  return every(counts, isCountReachable);
}

/** Every diagonal that fits the clues, the known cells and the houses already decided. */
export function feasible(houseCount: number, clues: Clue[], known: Known, fixed: (boolean | null)[]): boolean[][] {
  const groups = groupsOf(houseCount, clues);
  const createMember = (group: number) => {
    const belongsToGroup = (x: number) => groups[x] === group;
    return filter(range(houseCount), belongsToGroup);
  };
  const members = map(uniq(groups), createMember);
  const createDiagonalFromMask = (mask: number) => {
    const isHouseInMask = (index: number) => ((mask >> index) & 1) === 1;
    return map(range(houseCount), isHouseInMask);
  };
  const all = map(range(2 ** houseCount), createDiagonalFromMask);
  const fitsEveryClue = (diagonal: boolean[]) => {
    const fitsDecidedHouse = (x: number) => fixed[x] === null || fixed[x] === undefined || fixed[x] === diagonal[x];
    const doesRiddleHold = (clue: Clue) => riddleHolds(clue, diagonal);
    const doesGroupFit = (member: number[]) => groupFits(member, houseCount, known, clues, diagonal);
    return every(range(houseCount), fitsDecidedHouse) && every(clues, doesRiddleHold) && every(members, doesGroupFit);
  };
  return filter(all, fitsEveryClue);
}

/** For every house: the value all feasible diagonals agree on, or null. */
export function forced(houseCount: number, clues: Clue[], known: Known, fixed: (boolean | null)[]): (boolean | null)[] {
  const diagonals = feasible(houseCount, clues, known, fixed);
  const readForcedValue = (x: number) => {
    const agreesWithFirstDiagonal = (diagonal: boolean[]) => diagonal[x] === diagonals[0][x];
    return diagonals.length > 0 && every(diagonals, agreesWithFirstDiagonal) ? diagonals[0][x] : null;
  };
  return map(range(houseCount), readForcedValue);
}

/** Clues open to the player: the free ones and the opened seals. */
export const openClues = (cards: ClueCard[], opened: number[]) => {
  const isNotSealedOrInOpened = (clueCard: ClueCard, index: number) => !clueCard.sealed || includes(opened, index);
  return filter(cards, isNotSealedOrInOpened);
};

/** Does this set of open clues settle the whole diagonal (to the truth)? */
export function settles(truth: Matrix, open: number[], clues: Clue[]) {
  const length = truth.length;
  const diagonals = feasible(length, clues, knownFrom(truth, open, clues), map(range(length), constant(null)));
  const readTrueDiagonal = (x: number) => !!truth[x]?.[x];
  return diagonals.length === 1 && isEqual(diagonals[0], map(range(length), readTrueDiagonal));
}

/** The fewest seals that settle the diagonal (the par of a step). */
export function parentOf(truth: Matrix, open: number[], cards: ClueCard[]) {
  const hasSealed = (index: number) => !!cards[index]?.sealed;
  const sealed = filter(range(cards.length), hasSealed);
  const pickSealsFromMask = (mask: number) => {
    const isSealInMask = (_: number, index: number) => ((mask >> index) & 1) === 1;
    return filter(sealed, isSealInMask);
  };
  const picks = map(range(2 ** sealed.length), pickSealsFromMask);
  const settlesTruth = (pick: number[]) => settles(truth, open, openClues(cards, pick));
  const good = filter(picks, settlesTruth);
  return good.length === 0 ? sealed.length : Math.min(...map(good, "length"));
}
