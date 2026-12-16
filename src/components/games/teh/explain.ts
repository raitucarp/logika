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

const corners = (x: Pair, y: Pair) => ({ a: factor(x[0]), b: factor(x[1]), c: factor(y[0]), d: factor(y[1]) });

/** The working that turns an order into one blend (empty for a plain blend). */
function working(labels: Labels, order: Order) {
  const p = (q: Pair) => pairText(labels, q);
  return match(order)
    .with({ kind: "tambah" }, (o) => fill(labels.sumIs, { ...corners(o.x, o.y), x: p(o.x), y: p(o.y), s: p(targetOf(o) ?? o.x) }))
    .with({ kind: "kali" }, (o) => fill(labels.productIs, { ...corners(o.x, o.y), x: p(o.x), y: p(o.y), s: p(targetOf(o) ?? o.x) }))
    .with({ kind: "utuh" }, (o) => fill(labels.wholeIs, { n: num(o.n), s: p([o.n, 1]) }))
    .otherwise(() => "");
}

/** "s − r = d", or "s − r = d ∽ u" when the water came out negative. */
function diffText(labels: Labels, s: Pair, r: Pair) {
  const d = sub(s, r);
  const u = upright(d);
  const vars = { s: pairText(labels, s), r: pairText(labels, r), d: pairText(labels, d), u: pairText(labels, u) };
  return fill(d[1] < 0 ? labels.diffFlip : labels.diff, vars);
}

function rangeCheck(labels: Labels, lo: Pair, hi: Pair, bush: Pair) {
  const vars = { bush: pairText(labels, bush), lo: pairText(labels, lo), hi: pairText(labels, hi) };
  const d1 = diffText(labels, bush, lo);
  const d2 = diffText(labels, hi, bush);
  if (!leq(lo, bush)) return { ok: false, text: fill(labels.weakRange, { ...vars, d: d1 }) };
  if (!leq(bush, hi)) return { ok: false, text: fill(labels.strongRange, { ...vars, d: d2 }) };
  return { ok: true, text: fill(labels.goodRange, { ...vars, d1, d2 }) };
}

/** Is the bush right for the order, and why (or why not). */
export function explain(labels: Labels, order: Order, bush: Pair): { ok: boolean; text: string } {
  if (order.kind === "antara") return rangeCheck(labels, order.lo, order.hi, bush);
  const t = targetOf(order) ?? bush;
  const ok = same(bush, t);
  const vars = { bush: pairText(labels, bush), target: pairText(labels, t), l: productText(labels, bush[0], t[1]), r: productText(labels, bush[1], t[0]) };
  const check = fill(ok ? labels.goodSame : labels.wrongSame, vars);
  const naive = order.kind === "tambah" ? naiveSum(order.x, order.y) : null;
  const trap = !ok && naive && same(bush, naive) ? ` ${fill(labels.naiveTrap, { m: pairText(labels, naive) })}` : "";
  return { ok, text: `${working(labels, order)}${check}${trap}` };
}
