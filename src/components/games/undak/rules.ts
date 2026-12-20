import { constant, countBy, filter, find, flatMap, map, max, range, some, values } from "lodash-es";
import { match } from "ts-pattern";
import type { Edge } from "./relations";
import type { Order } from "./order-matrix";

/**
 * Pure rules of the stepped sanctuary. The elders' slips (or the meaning of
 * ⊆, "divides", "no longer than", "initial segment") give edges between
 * stones; their transitive closure says, for every two stones, whether one
 * must sit on a lower terrace, both must share a terrace (a preorder tie),
 * either may go anywhere (incomparable), or no punden can satisfy them.
 */


export type Need = "below" | "above" | "tie" | "free" | "clash";

const whenClash = () => "clash" as const;
const whenTie = () => "tie" as const;
const whenBelow = () => "below" as const;
const whenAbove = () => "above" as const;
const otherwiseFree = () => "free" as const;

/** Where stone x must sit relative to stone y (x ≠ y). */
export function need(order: Order, x: string, y: string): Need {
  const { matrix, kind } = order;
  const [forward, backward] = [matrix[x][y], matrix[y][x]];
  return match({
    isXy: forward > 0,
    isYx: backward > 0,
    isStrict: forward === 2 || backward === 2,
    isPre: kind === "preorder",
  })
    .with({ isXy: true, isYx: true, isStrict: true }, whenClash)
    .with({ isXy: true, isYx: true, isPre: true }, whenTie)
    .with({ isXy: true, isYx: true }, whenClash)
    .with({ isXy: true }, whenBelow)
    .with({ isYx: true }, whenAbove)
    .otherwise(otherwiseFree);
}

/** x < x: the rules put a stone below itself. */
export const selfLoop = ({ matrix }: Order, x: string) => matrix[x][x] === 2;

const pairs = (ids: string[]) => {
  const createPair = (x: string) => {
    const isNotX = (y: string) => y !== x;
    const createIdPair = (y: string) => [x, y] as const;
    return map(filter(ids, isNotX), createIdPair);
  };
  return flatMap(ids, createPair);
};

/** No punden can satisfy the round: a stone below itself, or two different stones forced both ways. */
export const impossible = (order: Order) => {
  const hasSelfLoop = (x: string) => selfLoop(order, x);
  const isClash = ([x, y]: readonly [string, string]) => need(order, x, y) === "clash";
  return some(order.ids, hasSelfLoop) || some(pairs(order.ids), isClash);
};

export const fits = (need: Need, terrace: number, targetY: number) =>
  match(need)
    .with("below", constant(terrace < targetY))
    .with("above", constant(terrace > targetY))
    .with("tie", constant(terrace === targetY))
    .with("free", constant(true))
    .with("clash", constant(false))
    .exhaustive();

export interface Conflict {
  readonly kind: "self" | Need;
  readonly x: string;
  readonly y: string;
  /** Terrace of y (equal to the chosen terrace when they would share it). */
  readonly targetTerrace: number;
}

/** First rule broken by putting x on terrace t, given the other placed stones. */
export function conflictAt(order: Order, x: string, terrace: number, placed: Record<string, number>): Conflict | null {
  if (selfLoop(order, x)) {
    const isTwinStone = (y: string) => y !== x && direct(order, x, y) && direct(order, y, x);
    // A two-stone loop reads better as "x < y and y < x" than as "x < x".
    const twin = find(order.ids, isTwinStone);
    return twin
      ? { kind: "clash", x, y: twin, targetTerrace: terrace }
      : { kind: "self", x, y: x, targetTerrace: terrace };
  }
  const isConflictingStone = ([y, targetY]: [string, number]) => y !== x && !fits(need(order, x, y), terrace, targetY);
  const hit = find(Object.entries(placed), isConflictingStone);
  return hit ? { kind: need(order, x, hit[0]), x, y: hit[0], targetTerrace: hit[1] } : null;
}

/** A stone z on the way from x to y, to explain a rule that only holds by transitivity. */
export const middle = ({ ids, matrix }: Order, x: string, y: string) => {
  const isMiddleStone = (z: string) => z !== x && z !== y && matrix[x][z] > 0 && matrix[z][y] > 0;
  return find(ids, isMiddleStone);
};

export const direct = ({ edges }: Order, x: string, y: string) => {
  const isEdgeBetween = (edge: Edge) => edge.x === x && edge.y === y;
  return some(edges, isEdgeBetween);
};

/** How many stones stand on each terrace. */
export const loads = (placed: Record<string, number>) => countBy(values(placed));

/** Terraces (1-based) that accept x now: not full and breaking no rule. */
export function openTerraces(
  order: Order,
  x: string,
  placed: Record<string, number>,
  terraces: number,
  width: number
): number[] {
  const load = loads(placed);
  const isOpenTerrace = (terraceIndex: number) =>
    (load[terraceIndex] ?? 0) < width && !conflictAt(order, x, terraceIndex, placed);
  return filter(range(1, terraces + 1), isOpenTerrace);
}

/** First empty slot (0-based) of terrace k, or null when it is full. */
export const freeSlot = (
  placed: Record<string, number>,
  slots: Record<string, number>,
  terrace: number,
  width: number
) => {
  const isFreeSlot = (index: number) => {
    const isStoneInSlot = (id: string) => placed[id] === terrace && slots[id] === index;
    return !some(Object.keys(placed), isStoneInSlot);
  };
  return find(range(width), isFreeSlot) ?? null;
};

export const heightOf = (placed: Record<string, number>) => max(values(placed)) ?? 0;

const whenZero = () => 3 as const;
const whenOne = () => 2 as const;
const otherwiseOneStar = () => 1 as const;

/** Three stars: no mistakes and every punden as low as it can be; then one star less per slip. */
export const starsFor = (mistakes: number, isThrifty: boolean): 1 | 2 | 3 =>
  match(mistakes + (isThrifty ? 0 : 1))
    .with(0, whenZero)
    .with(1, whenOne)
    .otherwise(otherwiseOneStar);
