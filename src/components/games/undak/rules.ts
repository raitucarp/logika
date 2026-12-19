import { countBy, filter, find, flatMap, fromPairs, map, max, range, reduce, some, values } from "lodash-es";
import { match } from "ts-pattern";
import type { Edge } from "./relations";
import type { Kind } from "./types";

/**
 * Pure rules of the stepped sanctuary. The elders' slips (or the meaning of
 * ⊆, "divides", "no longer than", "initial segment") give edges between
 * stones; their transitive closure says, for every two stones, whether one
 * must sit on a lower terrace, both must share a terrace (a preorder tie),
 * either may go anywhere (incomparable), or no punden can satisfy them.
 */

/** 0: no path; 1: a path of ≤ links; 2: a path with at least one < link. */
export type Link = 0 | 1 | 2;
export type Matrix = Record<string, Record<string, Link>>;

export interface Order {
  readonly ids: string[];
  readonly kind: Kind;
  readonly edges: Edge[];
  readonly m: Matrix;
}

const square = (ids: string[], f: (x: string, y: string) => Link): Matrix =>
  fromPairs(map(ids, (x) => [x, fromPairs(map(ids, (y) => [y, f(x, y)]))]));

/** The stricter of two links. */
const stronger = (link: Link, otherLink: Link): Link => (link >= otherLink ? link : otherLink);

const linkOf = (edges: Edge[], x: string, y: string): Link =>
  reduce(edges, (acc: Link, edge) => (edge.x === x && edge.y === y ? stronger(acc, edge.isStrict ? 2 : 1) : acc), 0);

/** Transitive closure (Floyd–Warshall): a path through any < link is strict. */
export function closure(ids: string[], edges: Edge[]): Matrix {
  const base = square(ids, (x, y) => linkOf(edges, x, y));
  return reduce(
    ids,
    (matrix, k) => square(ids, (x, y) => stronger(matrix[x][y], matrix[x][k] && matrix[k][y] ? stronger(matrix[x][k], matrix[k][y]) : 0)),
    base
  );
}

export const makeOrder = (ids: string[], kind: Kind, edges: Edge[]): Order => ({ ids, kind, edges, m: closure(ids, edges) });

export type Need = "below" | "above" | "tie" | "free" | "clash";

/** Where stone x must sit relative to stone y (x ≠ y). */
export function need(order: Order, x: string, y: string): Need {
  const { m, kind } = order;
  const [xy, yx] = [m[x][y], m[y][x]];
  return match({ isXy: xy > 0, isYx: yx > 0, isStrict: xy === 2 || yx === 2, isPre: kind === "preorder" })
    .with({ isXy: true, isYx: true, isStrict: true }, () => "clash" as const)
    .with({ isXy: true, isYx: true, isPre: true }, () => "tie" as const)
    .with({ isXy: true, isYx: true }, () => "clash" as const)
    .with({ isXy: true }, () => "below" as const)
    .with({ isYx: true }, () => "above" as const)
    .otherwise(() => "free" as const);
}

/** x < x: the rules put a stone below itself. */
export const selfLoop = ({ m }: Order, x: string) => m[x][x] === 2;

const pairs = (ids: string[]) => flatMap(ids, (x) => map(filter(ids, (y) => y !== x), (y) => [x, y] as const));

/** No punden can satisfy the round: a stone below itself, or two different stones forced both ways. */
export const impossible = (order: Order) => some(order.ids, (x) => selfLoop(order, x)) || some(pairs(order.ids), ([x, y]) => need(order, x, y) === "clash");

export const fits = (need: Need, t: number, ty: number) =>
  match(need)
    .with("below", () => t < ty)
    .with("above", () => t > ty)
    .with("tie", () => t === ty)
    .with("free", () => true)
    .with("clash", () => false)
    .exhaustive();

export interface Conflict {
  readonly kind: "self" | Need;
  readonly x: string;
  readonly y: string;
  /** Terrace of y (equal to the chosen terrace when they would share it). */
  readonly ty: number;
}

/** First rule broken by putting x on terrace t, given the other placed stones. */
export function conflictAt(order: Order, x: string, t: number, placed: Record<string, number>): Conflict | null {
  if (selfLoop(order, x)) {
    // A two-stone loop reads better as "x < y and y < x" than as "x < x".
    const twin = find(order.ids, (y) => y !== x && direct(order, x, y) && direct(order, y, x));
    return twin ? { kind: "clash", x, y: twin, ty: t } : { kind: "self", x, y: x, ty: t };
  }
  const hit = find(Object.entries(placed), ([y, ty]) => y !== x && !fits(need(order, x, y), t, ty));
  return hit ? { kind: need(order, x, hit[0]), x, y: hit[0], ty: hit[1] } : null;
}

/** A stone z on the way from x to y, to explain a rule that only holds by transitivity. */
export const middle = ({ ids, m }: Order, x: string, y: string) => find(ids, (z) => z !== x && z !== y && m[x][z] > 0 && m[z][y] > 0);

export const direct = ({ edges }: Order, x: string, y: string) => some(edges, (edge) => edge.x === x && edge.y === y);

/** How many stones stand on each terrace. */
export const loads = (placed: Record<string, number>) => countBy(values(placed));

/** Terraces (1-based) that accept x now: not full and breaking no rule. */
export function openTerraces(order: Order, x: string, placed: Record<string, number>, terraces: number, width: number): number[] {
  const load = loads(placed);
  return filter(range(1, terraces + 1), (t) => (load[t] ?? 0) < width && !conflictAt(order, x, t, placed));
}

/** First empty slot (0-based) of terrace k, or null when it is full. */
export const freeSlot = (placed: Record<string, number>, slots: Record<string, number>, k: number, width: number) =>
  find(range(width), (index) => !some(Object.keys(placed), (id) => placed[id] === k && slots[id] === index)) ?? null;

export const heightOf = (placed: Record<string, number>) => max(values(placed)) ?? 0;

/** Three stars: no mistakes and every punden as low as it can be; then one star less per slip. */
export const starsFor = (mistakes: number, isThrifty: boolean): 1 | 2 | 3 =>
  match(mistakes + (isThrifty ? 0 : 1))
    .with(0, () => 3 as const)
    .with(1, () => 2 as const)
    .otherwise(() => 1 as const);
