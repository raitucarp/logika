import { constant, filter, includes, map, range } from "lodash-es";
import { match } from "ts-pattern";
import { rotate } from "./rules-helpers";
import { sameSet, subsets } from "./rules-subsets";

/**
 * Pure rules of the guest lists. House x writes g(x), a group of houses;
 * the matrix holds m[x][y] = (y is on g(x)). The list nobody holds is
 * Ā = {x | x ∉ g(x)}: at every house x it does the opposite of g(x) at x,
 * so g(x) = Ā is impossible for every x (Cantor's theorem). The problem of
 * the section: a map from every possible list to a house, D = {g(B) |
 * g(B) ∉ B} and x = g(D), always shows two lists sharing a house.
 */

export type Matrix = boolean[][];

export const matrixOf = (lists: number[][], houseCount: number): Matrix => {
  const createMembershipRow = (x: number) => {
    const isListedHouse = (y: number) => includes(lists[x] ?? [], y);
    return map(range(houseCount), isListedHouse);
  };
  return map(range(houseCount), createMembershipRow);
};

export const onOwn = (matrix: Matrix, x: number) => !!matrix[x]?.[x];

/** Ā = {x | x ∉ g(x)}. */
export const abarOf = (matrix: Matrix): number[] => {
  const isNotOnOwnList = (x: number) => !onOwn(matrix, x);
  return filter(range(matrix.length), isNotOnOwnList);
};

export const rowSet = (matrix: Matrix, x: number): number[] => {
  const isListedInRow = (y: number) => !!matrix[x]?.[y];
  return filter(range(matrix.length), isListedInRow);
};

/** Houses where g(x) and Ā differ (x itself is always one of them). */
export const mismatches = (matrix: Matrix, x: number) => {
  const differsFromComplement = (y: number) => !!matrix[x]?.[y] !== !onOwn(matrix, y);
  return filter(range(matrix.length), differsFromComplement);
};

/** A copy of the matrix with cell (x, y) flipped. */
export const toggled = (matrix: Matrix, x: number, y: number): Matrix => {
  const toggleMatrixRow = (row: boolean[], index: number) => {
    const toggleMatrixCell = (isMember: boolean, position: number) =>
      index === x && position === y ? !isMember : isMember;
    return map(row, toggleMatrixCell);
  };
  return map(matrix, toggleMatrixRow);
};

/** Lists held by some house: index of a possible list → the houses holding it. */
export const holders = (matrix: Matrix, index: number) => {
  const holdsSubset = (x: number) => sameSet(rowSet(matrix, x), subsets(matrix.length)[index] ?? []);
  return filter(range(matrix.length), holdsSubset);
};

/** An answer plaque to "where do g(x) and Ā surely differ?". */
export type Answer = { readonly kind: "at"; readonly y: number } | { readonly kind: "far" } | { readonly kind: "none" };

/** Is house y in Ā? (from the decided diagonal: y ∈ Ā iff y ∉ g(y)). */
export const inAbar = (diagonal: (boolean | null)[], y: number) => diagonal[y] === false;

/**
 * What house y shows about the claim g(x) = Ā: the two visibly agree there,
 * visibly differ, or nobody can see g(x) at y.
 */
export function seenAt(
  known: (boolean | null)[][],
  diagonal: (boolean | null)[],
  x: number,
  y: number
): "agree" | "differ" | "unknown" {
  const isMember = known[x]?.[y];
  if (isMember === null || isMember === undefined || diagonal[y] === null || diagonal[y] === undefined)
    return "unknown";
  return isMember === inAbar(diagonal, y) ? "agree" : "differ";
}

/**
 * The answer plaques of a claim: house x itself (right), one wrong house
 * (where the lists visibly agree, else one nobody can see), and "no
 * difference". A far house (x < 0) gets "at that house", house 0, "none".
 */
export function answersFor(known: (boolean | null)[][], diagonal: (boolean | null)[], x: number): Answer[] {
  const length = diagonal.length;
  if (x < 0) return rotate<Answer>([{ kind: "far" }, { kind: "at", y: 0 }, { kind: "none" }], 1);
  const isNotX = (y: number) => y !== x;
  const others = filter(range(length), isNotX);
  const isAgree = (y: number) => seenAt(known, diagonal, x, y) === "agree";
  const agree = filter(others, isAgree);
  const isUnknown = (y: number) => seenAt(known, diagonal, x, y) === "unknown";
  const unknown = filter(others, isUnknown);
  const wrong = agree[0] ?? unknown[0];
  const all: Answer[] =
    wrong === undefined
      ? [{ kind: "at", y: x }, { kind: "none" }]
      : [{ kind: "at", y: x }, { kind: "at", y: wrong }, { kind: "none" }];
  return rotate(all, x + 1);
}

/** Stars from the blemish (mistakes, guesses, extra seals). */
export const starsFor = (blemish: number, limits: [number, number] = [0, 2]): 1 | 2 | 3 => {
  const isWithinThreeStars = () => blemish <= limits[0];
  const isWithinTwoStars = () => blemish <= limits[1];
  return match(blemish)
    .returnType<1 | 2 | 3>()
    .when(isWithinThreeStars, constant(3))
    .when(isWithinTwoStars, constant(2))
    .otherwise(constant(1));
};
