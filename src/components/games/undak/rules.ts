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
  ids: string[];
  kind: Kind;
  edges: Edge[];
  m: Matrix;
}

const square = (ids: string[], f: (x: string, y: string) => Link): Matrix =>
  fromPairs(map(ids, (x) => [x, fromPairs(map(ids, (y) => [y, f(x, y)]))])) as Matrix;

const linkOf = (edges: Edge[], x: string, y: string): Link =>
  reduce(edges, (acc: Link, e) => (e.x === x && e.y === y ? (Math.max(acc, e.strict ? 2 : 1) as Link) : acc), 0);

/** Transitive closure (Floyd–Warshall): a path through any < link is strict. */
export function closure(ids: string[], edges: Edge[]): Matrix {
  const base = square(ids, (x, y) => linkOf(edges, x, y));
  return reduce(
    ids,
    (m, k) => square(ids, (x, y) => Math.max(m[x][y], m[x][k] && m[k][y] ? Math.max(m[x][k], m[k][y]) : 0) as Link),
    base
  );
}

export const makeOrder = (ids: string[], kind: Kind, edges: Edge[]): Order => ({ ids, kind, edges, m: closure(ids, edges) });

export type Need = "below" | "above" | "tie" | "free" | "clash";

/** Where stone x must sit relative to stone y (x ≠ y). */
export function need(o: Order, x: string, y: string): Need {
  const [xy, yx] = [o.m[x][y], o.m[y][x]];
  return match({ xy: xy > 0, yx: yx > 0, strict: xy === 2 || yx === 2, pre: o.kind === "preorder" })
    .with({ xy: true, yx: true, strict: true }, () => "clash" as const)
    .with({ xy: true, yx: true, pre: true }, () => "tie" as const)
    .with({ xy: true, yx: true }, () => "clash" as const)
    .with({ xy: true }, () => "below" as const)
    .with({ yx: true }, () => "above" as const)
    .otherwise(() => "free" as const);
}

/** x < x: the rules put a stone below itself. */
export const selfLoop = (o: Order, x: string) => o.m[x][x] === 2;

const pairs = (ids: string[]) => flatMap(ids, (x) => map(filter(ids, (y) => y !== x), (y) => [x, y] as const));

/** No punden can satisfy the round: a stone below itself, or two different stones forced both ways. */
export const impossible = (o: Order) => some(o.ids, (x) => selfLoop(o, x)) || some(pairs(o.ids), ([x, y]) => need(o, x, y) === "clash");

export const fits = (n: Need, t: number, ty: number) =>
  match(n)
    .with("below", () => t < ty)
    .with("above", () => t > ty)
    .with("tie", () => t === ty)
    .with("free", () => true)
    .with("clash", () => false)
    .exhaustive();

export interface Conflict {
  kind: "self" | Need;
  x: string;
  y: string;
  /** Terrace of y (equal to the chosen terrace when they would share it). */
  ty: number;
}

/** First rule broken by putting x on terrace t, given the other placed stones. */
export function conflictAt(o: Order, x: string, t: number, placed: Record<string, number>): Conflict | null {
  if (selfLoop(o, x)) {
    // A two-stone loop reads better as "x < y and y < x" than as "x < x".
    const twin = find(o.ids, (y) => y !== x && direct(o, x, y) && direct(o, y, x));
    return twin ? { kind: "clash", x, y: twin, ty: t } : { kind: "self", x, y: x, ty: t };
  }
  const hit = find(Object.entries(placed), ([y, ty]) => y !== x && !fits(need(o, x, y), t, ty));
  return hit ? { kind: need(o, x, hit[0]), x, y: hit[0], ty: hit[1] } : null;
}

/** A stone z on the way from x to y, to explain a rule that only holds by transitivity. */
export const middle = (o: Order, x: string, y: string) => find(o.ids, (z) => z !== x && z !== y && o.m[x][z] > 0 && o.m[z][y] > 0);

export const direct = (o: Order, x: string, y: string) => some(o.edges, (e) => e.x === x && e.y === y);

/** How many stones stand on each terrace. */
export const loads = (placed: Record<string, number>) => countBy(values(placed));

/** Terraces (1-based) that accept x now: not full and breaking no rule. */
export function openTerraces(o: Order, x: string, placed: Record<string, number>, terraces: number, width: number): number[] {
  const load = loads(placed);
  return filter(range(1, terraces + 1), (t) => (load[t] ?? 0) < width && !conflictAt(o, x, t, placed));
}

/** First empty slot (0-based) of terrace k, or null when it is full. */
export const freeSlot = (placed: Record<string, number>, slots: Record<string, number>, k: number, width: number) =>
  find(range(width), (j) => !some(Object.keys(placed), (id) => placed[id] === k && slots[id] === j)) ?? null;

export const heightOf = (placed: Record<string, number>) => max(values(placed)) ?? 0;

/** Three stars: no mistakes and every punden as low as it can be; then one star less per slip. */
export const starsFor = (mistakes: number, thrifty: boolean): 1 | 2 | 3 =>
  match(mistakes + (thrifty ? 0 : 1))
    .with(0, () => 3 as const)
    .with(1, () => 2 as const)
    .otherwise(() => 1 as const);
