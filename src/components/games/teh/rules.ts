import { filter, find, flatMap, includes, map, range, some } from "lodash-es";
import { match } from "ts-pattern";
import type { Order, Pair, Spec } from "./types";

/**
 * Pure rules of the tea garden. A blend is a pair ⟨daun, air⟩ of whole
 * numbers with the water never zero; two blends are equally strong,
 * ⟨a, b⟩ ∽ ⟨c, d⟩, exactly when a × d = b × c (checked by products, never by
 * dividing). Every bush on one straight line through the factory has the
 * same strength, so a rail (a line through the origin) IS one strength, a
 * rational number. Sums [ad + bc, bd], products [ac, bd], the order (the
 * difference written with leaves ≥ 0 and water > 0) and whole numbers
 * i ↦ [i, 1] are computed here exactly.
 */

/** Zero without a sign (−0 would print as "0" anyway, but keeps keys honest). */
const z = (n: number) => n || 0;

export const keyOf = (pair: Pair) => `${pair[0]},${pair[1]}`;

export const gcd = (x: number, y: number): number => (y === 0 ? Math.abs(x) : gcd(y, x % y));

/** ⟨a, b⟩ ∽ ⟨c, d⟩ iff a × d = b × c. */
export const same = (pair: Pair, otherPair: Pair) => pair[0] * otherPair[1] === pair[1] * otherPair[0];

export const add = (pair: Pair, otherPair: Pair): Pair => [pair[0] * otherPair[1] + pair[1] * otherPair[0], pair[1] * otherPair[1]];

export const mul = (pair: Pair, otherPair: Pair): Pair => [pair[0] * otherPair[0], pair[1] * otherPair[1]];

/** s − r, as s + ⟨−a, b⟩: [c·b − d·a, d·b]. */
export const sub = (pair: Pair, otherPair: Pair): Pair => add(pair, [z(-otherPair[0]), otherPair[1]]);

/** The same blend written with positive water: ⟨−i, −j⟩ ∽ ⟨i, j⟩. */
export const upright = (pair: Pair): Pair => (pair[1] < 0 ? [z(-pair[0]), -pair[1]] : pair);

/** r ≤ s iff s − r can be written with leaves ≥ 0 and water > 0. */
export const leq = (pair: Pair, otherPair: Pair) => upright(sub(otherPair, pair))[0] >= 0;

/** The rail (line through the factory) a bush stands on: its simplest blend with positive water. */
export function lineOf(pair: Pair): Pair {
  const g = gcd(pair[0], pair[1]) || 1;
  return upright([z(pair[0] / g), pair[1] / g]);
}

/** The blend whose strength an order asks for (none for a range). */
export const targetOf = (order: Order): Pair | null =>
  match(order)
    .with({ kind: "takar" }, ({ pair }) => pair)
    .with({ kind: "tambah" }, ({ x, y }) => add(x, y))
    .with({ kind: "kali" }, ({ x, y }) => mul(x, y))
    .with({ kind: "utuh" }, ({ n }): Pair => [n, 1])
    .with({ kind: "antara" }, () => null)
    .exhaustive();

/** Does a bush of blend `p` fill the order? */
export function accepts(order: Order, pair: Pair) {
  const target = targetOf(order);
  if (target) return same(pair, target);
  return order.kind === "antara" && leq(order.lo, pair) && leq(pair, order.hi);
}

/** The naive "sum" that adds leaves to leaves and water to water (it is not the sum). */
export const naiveSum = (pair: Pair, otherPair: Pair): Pair => [pair[0] + otherPair[0], pair[1] + otherPair[1]];

export const inWindow = (spec: Spec, pair: Pair) =>
  pair[0] >= spec.window.a[0] && pair[0] <= spec.window.a[1] && pair[1] >= spec.window.b[0] && pair[1] <= spec.window.b[1];

const has = (list: Pair[] | undefined, pair: Pair) => includes(map(list ?? [], keyOf), keyOf(pair));

export const isRock = ({ rocks }: Spec, pair: Pair) => has(rocks, pair);

export const isRipe = ({ ripe }: Spec, pair: Pair) => has(ripe, pair);

/** Every bush point of the window (water never zero, boulders excluded). */
export const bushes = (spec: Spec): Pair[] =>
  filter(
    flatMap(range(spec.window.b[0], spec.window.b[1] + 1), (b) => map(range(spec.window.a[0], spec.window.a[1] + 1), (a): Pair => [a, b])),
    (pair) => pair[1] !== 0 && !isRock(spec, pair)
  );

/** The first boulder between the factory and `p` on its rail, if any. */
export function blocker(spec: Spec, pair: Pair): Pair | null {
  const g = gcd(pair[0], pair[1]);
  const step: Pair = [pair[0] / g, pair[1] / g];
  const k = find(range(1, g), (index) => isRock(spec, [step[0] * index, step[1] * index]));
  return k === undefined ? null : [step[0] * k, step[1] * k];
}

/**
 * How far a rail runs on one side of the factory (sign ±1 along its simplest
 * blend): the last lattice step before a boulder, or past the window edge.
 */
export function reach(spec: Spec, line: Pair, sign: 1 | -1) {
  const at = (k: number): Pair => [z(line[0] * k * sign), line[1] * k * sign];
  const steps = range(1, 40);
  const rock = find(steps, (step) => isRock(spec, at(step)));
  const out = find(steps, (step) => !inWindow(spec, at(step))) ?? 40;
  return rock !== undefined && rock < out ? { k: rock - 1, rock: at(rock) } : { k: out - 1, rock: null };
}

/** Bushes that can still fill an order: ripe, not yet picked, not behind a boulder. */
export const candidates = (spec: Spec, order: Order, picked: string[]) =>
  filter(spec.ripe, (pair) => inWindow(spec, pair) && !includes(picked, keyOf(pair)) && !blocker(spec, pair) && accepts(order, pair));

/** Is a rail of this line already laid? */
export const railed = (rails: string[], pair: Pair) => includes(rails, keyOf(lineOf(pair)));

/** Blemishes: every wrong bush, and every new rail beyond the fewest possible. */
export const blemishOf = (mistakes: number, aims: number, par: number) => mistakes + Math.max(0, aims - par);

export const starsFor = (blemish: number): 1 | 2 | 3 => match(blemish)
  .returnType<1 | 2 | 3>()
  .when(() => blemish === 0, () => 3)
  .when(() => blemish <= 2, () => 2)
  .otherwise(() => 1);

/** Is any bush of the list on the given line? (for the class markers) */
export const onLine = (pair: Pair, line: Pair) => pair[1] !== 0 && same(pair, line);

export const anyOnLine = (list: Pair[], line: Pair) => some(list, (pair) => onLine(pair, line));
