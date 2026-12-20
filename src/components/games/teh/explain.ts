import { match } from "ts-pattern";
import { naiveSum, targetOf } from "./rules";
import { lessOrEqual, same, sub, upright } from "./rules-arithmetic";
import { factor, fill, number, pairText, productText } from "./text";
import type { Labels, Order, Pair } from "./types";
import { constant } from "lodash-es";

interface SumOrder {
  readonly kind: "tambah";
  readonly x: Pair;
  readonly y: Pair;
  readonly say?: string;
}

interface ProductOrder {
  readonly kind: "kali";
  readonly x: Pair;
  readonly y: Pair;
  readonly say?: string;
}

interface WhenUtuhInput {
  wholeNumber: number;
}

/**
 * Nek Saniah's check at the bush, told as a toast: the order's blend worked
 * out first (the sum [ad + bc, bd], the product [ac, bd], the whole number
 * [n, 1]), then the two products a × d and b × c side by side; for a range,
 * the two differences written with leaves ≥ 0 and water > 0. Never a division.
 */

const corners = (pair: Pair, otherPair: Pair) => ({
  a: factor(pair[0]),
  b: factor(pair[1]),
  c: factor(otherPair[0]),
  d: factor(otherPair[1]),
});

/** The working that turns an order into one blend (empty for a plain blend). */
function working(labels: Labels, order: Order) {
  const { sumIs, productIs, wholeIs } = labels;
  const textOf = (pair: Pair) => pairText(labels, pair);
  const whenTambah = (sumOrder: SumOrder) =>
    fill(sumIs, {
      ...corners(sumOrder.x, sumOrder.y),
      x: textOf(sumOrder.x),
      y: textOf(sumOrder.y),
      s: textOf(targetOf(sumOrder) ?? sumOrder.x),
    });
  const whenKali = (productOrder: ProductOrder) =>
    fill(productIs, {
      ...corners(productOrder.x, productOrder.y),
      x: textOf(productOrder.x),
      y: textOf(productOrder.y),
      s: textOf(targetOf(productOrder) ?? productOrder.x),
    });
  const whenUtuh = ({ wholeNumber }: WhenUtuhInput) =>
    fill(wholeIs, { n: number(wholeNumber), s: textOf([wholeNumber, 1]) });
  return match(order)
    .with({ kind: "tambah" }, whenTambah)
    .with({ kind: "kali" }, whenKali)
    .with({ kind: "utuh" }, whenUtuh)
    .otherwise(constant(""));
}

/** "s − r = d", or "s − r = d ∽ u" when the water came out negative. */
function differenceText(labels: Labels, pair: Pair, otherPair: Pair) {
  const { differenceFlip, difference } = labels;
  const currentPair = sub(pair, otherPair);
  const anotherPair = upright(currentPair);
  const variables = {
    s: pairText(labels, pair),
    r: pairText(labels, otherPair),
    d: pairText(labels, currentPair),
    u: pairText(labels, anotherPair),
  };
  return fill(currentPair[1] < 0 ? differenceFlip : difference, variables);
}

function rangeCheck(labels: Labels, pair: Pair, otherPair: Pair, bush: Pair) {
  const { weakRange, strongRange, goodRange } = labels;
  const variables = { bush: pairText(labels, bush), lo: pairText(labels, pair), hi: pairText(labels, otherPair) };
  const lowDifference = differenceText(labels, bush, pair);
  const highDifference = differenceText(labels, otherPair, bush);
  if (!lessOrEqual(pair, bush)) return { isOk: false, text: fill(weakRange, { ...variables, d: lowDifference }) };
  if (!lessOrEqual(bush, otherPair))
    return { isOk: false, text: fill(strongRange, { ...variables, d: highDifference }) };
  return { isOk: true, text: fill(goodRange, { ...variables, d1: lowDifference, d2: highDifference }) };
}

/** Is the bush right for the order, and why (or why not). */
export function explain(labels: Labels, order: Order, bush: Pair): { isOk: boolean; text: string } {
  const { goodSame, wrongSame, naiveTrap } = labels;
  if (order.kind === "antara") return rangeCheck(labels, order.low, order.high, bush);
  const target = targetOf(order) ?? bush;
  const isOk = same(bush, target);
  const variables = {
    bush: pairText(labels, bush),
    target: pairText(labels, target),
    l: productText(labels, bush[0], target[1]),
    r: productText(labels, bush[1], target[0]),
  };
  const check = fill(isOk ? goodSame : wrongSame, variables);
  const naive = order.kind === "tambah" ? naiveSum(order.x, order.y) : null;
  const trap = !isOk && naive && same(bush, naive) ? ` ${fill(naiveTrap, { m: pairText(labels, naive) })}` : "";
  return { isOk, text: `${working(labels, order)}${check}${trap}` };
}
