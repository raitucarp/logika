import { constant, filter, find, flatMap, includes, map, range, some } from "lodash-es";
import { match } from "ts-pattern";
import type { Order, Pair, Specification } from "./types";
import type { StepDirection } from "../engine/types";
import { whenUtuh, z } from "./rules-helpers";
import type { WhenTakarInput, WhenTambahInput } from "./rules-types";
import { add, greatestCommonDivisor, lessOrEqual, multiply, same, upright } from "./rules-arithmetic";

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

export const keyOf = (pair: Pair) => `${pair[0]},${pair[1]}`;

/** The rail (line through the factory) a bush stands on: its simplest blend with positive water. */
export function lineOf(pair: Pair): Pair {
  const divisor = greatestCommonDivisor(pair[0], pair[1]) || 1;
  return upright([z(pair[0] / divisor), pair[1] / divisor]);
}

/** The blend whose strength an order asks for (none for a range). */
export const targetOf = (order: Order): Pair | null => {
  const whenTakar = ({ pair }: WhenTakarInput) => pair;
  const whenTambah = ({ x, y }: WhenTambahInput) => add(x, y);
  const whenKali = ({ x, y }: WhenTambahInput) => multiply(x, y);
  return match(order)
    .with({ kind: "takar" }, whenTakar)
    .with({ kind: "tambah" }, whenTambah)
    .with({ kind: "kali" }, whenKali)
    .with({ kind: "utuh" }, whenUtuh)
    .with({ kind: "antara" }, constant(null))
    .exhaustive();
};

/** Does a bush of blend `p` fill the order? */
export function accepts(order: Order, pair: Pair) {
  const target = targetOf(order);
  if (target) return same(pair, target);
  return order.kind === "antara" && lessOrEqual(order.low, pair) && lessOrEqual(pair, order.high);
}

/** The naive "sum" that adds leaves to leaves and water to water (it is not the sum). */
export const naiveSum = (pair: Pair, otherPair: Pair): Pair => [pair[0] + otherPair[0], pair[1] + otherPair[1]];

export const inWindow = (specification: Specification, pair: Pair) =>
  pair[0] >= specification.window.leaves[0] &&
  pair[0] <= specification.window.leaves[1] &&
  pair[1] >= specification.window.water[0] &&
  pair[1] <= specification.window.water[1];

const has = (list: Pair[] | undefined, pair: Pair) => includes(map(list ?? [], keyOf), keyOf(pair));

export const isRock = ({ rocks }: Specification, pair: Pair) => has(rocks, pair);

export const isRipe = ({ ripe }: Specification, pair: Pair) => has(ripe, pair);

/** Every bush point of the window (water never zero, boulders excluded). */
export const bushes = (specification: Specification): Pair[] => {
  const createBush = (index: number) => {
    const createBushPoint = (otherIndex: number): Pair => [otherIndex, index];
    return map(range(specification.window.leaves[0], specification.window.leaves[1] + 1), createBushPoint);
  };
  const isOpenBush = (pair: Pair) => pair[1] !== 0 && !isRock(specification, pair);
  return filter(
    flatMap(range(specification.window.water[0], specification.window.water[1] + 1), createBush),
    isOpenBush
  );
};

/** The first boulder between the factory and `p` on its rail, if any. */
export function blocker(specification: Specification, pair: Pair): Pair | null {
  const divisor = greatestCommonDivisor(pair[0], pair[1]);
  const step: Pair = [pair[0] / divisor, pair[1] / divisor];
  const isRockAtStep = (index: number) => isRock(specification, [step[0] * index, step[1] * index]);
  const blockedStep = find(range(1, divisor), isRockAtStep);
  return blockedStep === undefined ? null : [step[0] * blockedStep, step[1] * blockedStep];
}

/**
 * How far a rail runs on one side of the factory (sign ±1 along its simplest
 * blend): the last lattice step before a boulder, or past the window edge.
 */
export function reach(specification: Specification, line: Pair, sign: StepDirection) {
  const at = (stepNumber: number): Pair => [z(line[0] * stepNumber * sign), line[1] * stepNumber * sign];
  const steps = range(1, 40);
  const isRockOnRail = (step: number) => isRock(specification, at(step));
  const rock = find(steps, isRockOnRail);
  const isStepOutsideWindow = (step: number) => !inWindow(specification, at(step));
  const out = find(steps, isStepOutsideWindow) ?? 40;
  return rock !== undefined && rock < out ? { dayIndex: rock - 1, rock: at(rock) } : { dayIndex: out - 1, rock: null };
}

/** Bushes that can still fill an order: ripe, not yet picked, not behind a boulder. */
export const candidates = (specification: Specification, order: Order, picked: string[]) => {
  const isCandidateBush = (pair: Pair) =>
    inWindow(specification, pair) &&
    !includes(picked, keyOf(pair)) &&
    !blocker(specification, pair) &&
    accepts(order, pair);
  return filter(specification.ripe, isCandidateBush);
};

/** Is a rail of this line already laid? */
export const railed = (rails: string[], pair: Pair) => includes(rails, keyOf(lineOf(pair)));

/** Blemishes: every wrong bush, and every new rail beyond the fewest possible. */
export const blemishOf = (mistakes: number, aims: number, parent: number) => mistakes + Math.max(0, aims - parent);

export const starsFor = (blemish: number): 1 | 2 | 3 =>
  match(blemish)
    .returnType<1 | 2 | 3>()
    .when(constant(blemish === 0), constant(3))
    .when(constant(blemish <= 2), constant(2))
    .otherwise(constant(1));

/** Is any bush of the list on the given line? (for the class markers) */
export const onLine = (pair: Pair, line: Pair) => pair[1] !== 0 && same(pair, line);

export const anyOnLine = (list: Pair[], line: Pair) => {
  const isBushOnLine = (pair: Pair) => onLine(pair, line);
  return some(list, isBushOnLine);
};
