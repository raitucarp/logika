import { match } from "ts-pattern";
import { leq, naiveSum, same, sub, targetOf, upright } from "./rules";
import { factor, fill, num, pairText, productText } from "./text";
import type { Labels, Order, Pair } from "./types";

/**
 * Nek Saniah's check at the bush, told as a toast: the order's blend worked
 * out first (the sum [ad + bc, bd], the product [ac, bd], the whole number
 * [n, 1]), then the two products a × d and b × c side by side; for a range,
 * the two differences written with leaves ≥ 0 and water > 0. Never a division.
 */

const corners = (pair: Pair, otherPair: Pair) => ({ a: factor(pair[0]), b: factor(pair[1]), c: factor(otherPair[0]), d: factor(otherPair[1]) });

/** The working that turns an order into one blend (empty for a plain blend). */
function working(labels: Labels, order: Order) {
  const { sumIs, productIs, wholeIs } = labels;
  const p = (pair: Pair) => pairText(labels, pair);
  return match(order)
    .with({ kind: "tambah" }, (o) => fill(sumIs, { ...corners(o.x, o.y), x: p(o.x), y: p(o.y), s: p(targetOf(o) ?? o.x) }))
    .with({ kind: "kali" }, (o) => fill(productIs, { ...corners(o.x, o.y), x: p(o.x), y: p(o.y), s: p(targetOf(o) ?? o.x) }))
    .with({ kind: "utuh" }, ({ n }) => fill(wholeIs, { n: num(n), s: p([n, 1]) }))
    .otherwise(() => "");
}

/** "s − r = d", or "s − r = d ∽ u" when the water came out negative. */
function diffText(labels: Labels, pair: Pair, otherPair: Pair) {
  const { diffFlip, diff } = labels;
  const currentPair = sub(pair, otherPair);
  const u = upright(currentPair);
  const vars = { s: pairText(labels, pair), r: pairText(labels, otherPair), d: pairText(labels, currentPair), u: pairText(labels, u) };
  return fill(currentPair[1] < 0 ? diffFlip : diff, vars);
}

function rangeCheck(labels: Labels, pair: Pair, otherPair: Pair, bush: Pair) {
  const { weakRange, strongRange, goodRange } = labels;
  const vars = { bush: pairText(labels, bush), lo: pairText(labels, pair), hi: pairText(labels, otherPair) };
  const d1 = diffText(labels, bush, pair);
  const d2 = diffText(labels, otherPair, bush);
  if (!leq(pair, bush)) return { isOk: false, text: fill(weakRange, { ...vars, d: d1 }) };
  if (!leq(bush, otherPair)) return { isOk: false, text: fill(strongRange, { ...vars, d: d2 }) };
  return { isOk: true, text: fill(goodRange, { ...vars, d1, d2 }) };
}

/** Is the bush right for the order, and why (or why not). */
export function explain(labels: Labels, order: Order, bush: Pair): { isOk: boolean; text: string } {
  const { goodSame, wrongSame, naiveTrap } = labels;
  if (order.kind === "antara") return rangeCheck(labels, order.lo, order.hi, bush);
  const target = targetOf(order) ?? bush;
  const isOk = same(bush, target);
  const vars = { bush: pairText(labels, bush), target: pairText(labels, target), l: productText(labels, bush[0], target[1]), r: productText(labels, bush[1], target[0]) };
  const check = fill(isOk ? goodSame : wrongSame, vars);
  const naive = order.kind === "tambah" ? naiveSum(order.x, order.y) : null;
  const trap = !isOk && naive && same(bush, naive) ? ` ${fill(naiveTrap, { m: pairText(labels, naive) })}` : "";
  return { isOk, text: `${working(labels, order)}${check}${trap}` };
}
