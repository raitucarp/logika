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

export const keyOf = (p: Pair) => `${p[0]},${p[1]}`;

export const gcd = (x: number, y: number): number => (y === 0 ? Math.abs(x) : gcd(y, x % y));

/** ⟨a, b⟩ ∽ ⟨c, d⟩ iff a × d = b × c. */
export const same = (p: Pair, q: Pair) => p[0] * q[1] === p[1] * q[0];

export const add = (x: Pair, y: Pair): Pair => [x[0] * y[1] + x[1] * y[0], x[1] * y[1]];

export const mul = (x: Pair, y: Pair): Pair => [x[0] * y[0], x[1] * y[1]];

/** s − r, as s + ⟨−a, b⟩: [c·b − d·a, d·b]. */
export const sub = (s: Pair, r: Pair): Pair => add(s, [z(-r[0]), r[1]]);

/** The same blend written with positive water: ⟨−i, −j⟩ ∽ ⟨i, j⟩. */
export const upright = (p: Pair): Pair => (p[1] < 0 ? [z(-p[0]), -p[1]] : p);

/** r ≤ s iff s − r can be written with leaves ≥ 0 and water > 0. */
export const leq = (r: Pair, s: Pair) => upright(sub(s, r))[0] >= 0;

/** The rail (line through the factory) a bush stands on: its simplest blend with positive water. */
export function lineOf(p: Pair): Pair {
  const g = gcd(p[0], p[1]) || 1;
  return upright([z(p[0] / g), p[1] / g]);
}

/** The blend whose strength an order asks for (none for a range). */
export const targetOf = (order: Order): Pair | null =>
  match(order)
    .with({ kind: "takar" }, (o) => o.pair)
    .with({ kind: "tambah" }, (o) => add(o.x, o.y))
    .with({ kind: "kali" }, (o) => mul(o.x, o.y))
    .with({ kind: "utuh" }, (o): Pair => [o.n, 1])
    .with({ kind: "antara" }, () => null)
    .exhaustive();

/** Does a bush of blend `p` fill the order? */
export function accepts(order: Order, p: Pair) {
  const t = targetOf(order);
  if (t) return same(p, t);
  return order.kind === "antara" && leq(order.lo, p) && leq(p, order.hi);
}

/** The naive "sum" that adds leaves to leaves and water to water (it is not the sum). */
export const naiveSum = (x: Pair, y: Pair): Pair => [x[0] + y[0], x[1] + y[1]];

export const inWindow = (spec: Spec, p: Pair) =>
  p[0] >= spec.window.a[0] && p[0] <= spec.window.a[1] && p[1] >= spec.window.b[0] && p[1] <= spec.window.b[1];

const has = (list: Pair[] | undefined, p: Pair) => includes(map(list ?? [], keyOf), keyOf(p));

export const isRock = (spec: Spec, p: Pair) => has(spec.rocks, p);

export const isRipe = (spec: Spec, p: Pair) => has(spec.ripe, p);

/** Every bush point of the window (water never zero, boulders excluded). */
export const bushes = (spec: Spec): Pair[] =>
  filter(
    flatMap(range(spec.window.b[0], spec.window.b[1] + 1), (b) => map(range(spec.window.a[0], spec.window.a[1] + 1), (a): Pair => [a, b])),
    (p) => p[1] !== 0 && !isRock(spec, p)
  );

/** The first boulder between the factory and `p` on its rail, if any. */
export function blocker(spec: Spec, p: Pair): Pair | null {
  const g = gcd(p[0], p[1]);
  const step: Pair = [p[0] / g, p[1] / g];
  const k = find(range(1, g), (i) => isRock(spec, [step[0] * i, step[1] * i]));
  return k === undefined ? null : [step[0] * k, step[1] * k];
}

/**
 * How far a rail runs on one side of the factory (sign ±1 along its simplest
 * blend): the last lattice step before a boulder, or past the window edge.
 */
export function reach(spec: Spec, line: Pair, sign: 1 | -1) {
  const at = (k: number): Pair => [z(line[0] * k * sign), line[1] * k * sign];
  const steps = range(1, 40);
  const rock = find(steps, (k) => isRock(spec, at(k)));
  const out = find(steps, (k) => !inWindow(spec, at(k))) ?? 40;
  return rock !== undefined && rock < out ? { k: rock - 1, rock: at(rock) } : { k: out - 1, rock: null };
}

/** Bushes that can still fill an order: ripe, not yet picked, not behind a boulder. */
export const candidates = (spec: Spec, order: Order, picked: string[]) =>
  filter(spec.ripe, (p) => inWindow(spec, p) && !includes(picked, keyOf(p)) && !blocker(spec, p) && accepts(order, p));

/** Is a rail of this line already laid? */
export const railed = (rails: string[], p: Pair) => includes(rails, keyOf(lineOf(p)));

/** Blemishes: every wrong bush, and every new rail beyond the fewest possible. */
export const blemishOf = (mistakes: number, aims: number, par: number) => mistakes + Math.max(0, aims - par);

export const starsFor = (blemish: number): 1 | 2 | 3 => (blemish === 0 ? 3 : blemish <= 2 ? 2 : 1);

/** Is any bush of the list on the given line? (for the class markers) */
export const onLine = (p: Pair, line: Pair) => p[1] !== 0 && same(p, line);

export const anyOnLine = (list: Pair[], line: Pair) => some(list, (p) => onLine(p, line));
