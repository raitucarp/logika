import { filter, findIndex, includes, map, range, sortBy, uniq, xor } from "lodash-es";
import { match } from "ts-pattern";

/**
 * Pure rules of the guest lists. House x writes g(x), a group of houses;
 * the matrix holds m[x][y] = (y is on g(x)). The list nobody holds is
 * Ā = {x | x ∉ g(x)}: at every house x it does the opposite of g(x) at x,
 * so g(x) = Ā is impossible for every x (Cantor's theorem). The problem of
 * the section: a map from every possible list to a house, D = {g(B) |
 * g(B) ∉ B} and x = g(D), always shows two lists sharing a house.
 */

export type Matrix = boolean[][];

export const matrixOf = (lists: number[][], n: number): Matrix =>
  map(range(n), (x) => map(range(n), (y) => includes(lists[x] ?? [], y)));

export const onOwn = (matrix: Matrix, x: number) => !!matrix[x]?.[x];

/** Ā = {x | x ∉ g(x)}. */
export const abarOf = (matrix: Matrix): number[] => filter(range(matrix.length), (x) => !onOwn(matrix, x));

export const rowSet = (matrix: Matrix, x: number): number[] => filter(range(matrix.length), (y) => !!matrix[x]?.[y]);

export const sameSet = (a: number[], b: number[]) => xor(uniq(a), uniq(b)).length === 0;

/** Houses where g(x) and Ā differ (x itself is always one of them). */
export const mismatches = (matrix: Matrix, x: number) => filter(range(matrix.length), (y) => !!matrix[x]?.[y] !== !onOwn(matrix, y));

/** A copy of the matrix with cell (x, y) flipped. */
export const toggled = (matrix: Matrix, x: number, y: number): Matrix =>
  map(matrix, (row, index) => map(row, (isV, position) => (index === x && position === y ? !isV : isV)));

/** Every possible list of n houses: by size, then dictionary order (∅, {0}, {1}, {0, 1}, …). */
export const subsets = (n: number): number[][] =>
  sortBy(
    map(range(2 ** n), (mask) => filter(range(n), (index) => ((mask >> index) & 1) === 1)),
    [(s) => s.length, (s) => s.join(",")]
  );

/** Index of a list among all possible lists. */
export const subsetIndex = (n: number, s: number[]) => findIndex(subsets(n), (subset) => sameSet(subset, s));

/** Lists held by some house: index of a possible list → the houses holding it. */
export const holders = (matrix: Matrix, index: number) => filter(range(matrix.length), (x) => sameSet(rowSet(matrix, x), subsets(matrix.length)[index] ?? []));

/** Does list i (given to house give[i]) put that house into D? True when g(B) ∉ B. */
export const feedsD = (n: number, give: number[], index: number) => !includes(subsets(n)[index] ?? [], give[index]);

/** D = {g(B) | g(B) ∉ B}. */
export const dOf = (n: number, give: number[]) =>
  sortBy(uniq(filter(map(subsets(n), (_, index) => (feedsD(n, give, index) ? give[index] : -1)), (x) => x >= 0)));

/** The trap: D's own card, x = g(D), and the other cards also given to x (the collision). */
export function trapOf(n: number, give: number[]) {
  const d = dOf(n, give);
  const di = subsetIndex(n, d);
  const x = give[di] ?? 0;
  const twins = filter(range(2 ** n), (index) => index !== di && give[index] === x);
  return { d, di, x, twins };
}

/** An answer plaque to "where do g(x) and Ā surely differ?". */
export type Answer = { readonly kind: "at"; readonly y: number } | { readonly kind: "far" } | { readonly kind: "none" };

const rotate = <T>(xs: T[], n: number) => {
  const r = ((n % xs.length) + xs.length) % xs.length;
  return [...xs.slice(r), ...xs.slice(0, r)];
};

/** Is house y in Ā? (from the decided diagonal: y ∈ Ā iff y ∉ g(y)). */
export const inAbar = (diag: (boolean | null)[], y: number) => diag[y] === false;

/**
 * What house y shows about the claim g(x) = Ā: the two visibly agree there,
 * visibly differ, or nobody can see g(x) at y.
 */
export function seenAt(known: (boolean | null)[][], diag: (boolean | null)[], x: number, y: number): "agree" | "differ" | "unknown" {
  const isV = known[x]?.[y];
  if (isV === null || isV === undefined || diag[y] === null || diag[y] === undefined) return "unknown";
  return isV === inAbar(diag, y) ? "agree" : "differ";
}

/**
 * The answer plaques of a claim: house x itself (right), one wrong house
 * (where the lists visibly agree, else one nobody can see), and "no
 * difference". A far house (x < 0) gets "at that house", house 0, "none".
 */
export function answersFor(known: (boolean | null)[][], diag: (boolean | null)[], x: number): Answer[] {
  const n = diag.length;
  if (x < 0) return rotate<Answer>([{ kind: "far" }, { kind: "at", y: 0 }, { kind: "none" }], 1);
  const others = filter(range(n), (y) => y !== x);
  const agree = filter(others, (y) => seenAt(known, diag, x, y) === "agree");
  const unknown = filter(others, (y) => seenAt(known, diag, x, y) === "unknown");
  const wrong = agree[0] ?? unknown[0];
  const all: Answer[] = wrong === undefined ? [{ kind: "at", y: x }, { kind: "none" }] : [{ kind: "at", y: x }, { kind: "at", y: wrong }, { kind: "none" }];
  return rotate(all, x + 1);
}

/** Stars from the blemish (mistakes, guesses, extra seals). */
export const starsFor = (blemish: number, limits: [number, number] = [0, 2]): 1 | 2 | 3 =>
  match(blemish)
    .returnType<1 | 2 | 3>()
    .when(() => blemish <= limits[0], () => 3)
    .when(() => blemish <= limits[1], () => 2)
    .otherwise(() => 1);
