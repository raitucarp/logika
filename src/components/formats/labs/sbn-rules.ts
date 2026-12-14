import { filter, find, flatMap, isInteger, isNumber, map, range, uniqBy } from "lodash-es";
import { match } from "ts-pattern";
import type { SbnFleet, SbnRule } from "@/data/schema/schroder-lab";
import { has, isPair, keyOf, nth, sameElem, shownCount, type Elem } from "./sbn-math";

const num = (e: Elem) => (isNumber(e) ? e : Number.NaN);
const pairOf = (e: Elem) => (isPair(e) ? e : { n: Number.NaN, m: Number.NaN });
/** −0 and 0 are the same boat. */
const tidy = (x: number) => (x === 0 ? 0 : x);

/** The berth across the strait that boat e takes under the rule. */
export const apply = (rule: SbnRule, e: Elem): Elem =>
  match(rule.kind)
    .with("same", () => e)
    .with("scale", () => tidy(num(e) * (rule.k ?? 1)))
    .with("shift", () => num(e) + (rule.k ?? 0))
    .with("negate", () => tidy(-num(e)))
    .with("fold", () => (num(e) > 0 ? 2 * num(e) : (rule.k ?? 1) - 2 * num(e)))
    .with("pairLeft", () => ({ n: num(e), m: 0 }))
    .with("pairDiag", () => ({ n: num(e), m: num(e) }))
    .with("primePower", () => 2 ** pairOf(e).n * 3 ** pairOf(e).m)
    .with("sumPair", () => pairOf(e).n + pairOf(e).m)
    .with("absPlus", () => Math.abs(num(e)) + 1)
    .with("halve", () => Math.floor(num(e) / 2))
    .with("table", () => rule.table?.[num(e) - 1] ?? Number.NaN)
    .exhaustive();

/** Exponent of prime p in x (x ≥ 1). */
const power = (x: number, p: number): number => (x % p === 0 ? 1 + power(x / p, p) : 0);

/** Every candidate boat that the rule could send to berth b (checked against the fleet afterwards). */
const candidates = (rule: SbnRule, b: Elem): Elem[] =>
  match(rule.kind)
    .with("same", () => [b])
    .with("scale", () => (num(b) % (rule.k ?? 1) === 0 ? [tidy(num(b) / (rule.k ?? 1))] : []))
    .with("shift", () => [num(b) - (rule.k ?? 0)])
    .with("negate", () => [tidy(-num(b))])
    .with("fold", () => filter([num(b) / 2, tidy(((rule.k ?? 1) - num(b)) / 2)], isInteger))
    .with("pairLeft", () => (pairOf(b).m === 0 ? [pairOf(b).n] : []))
    .with("pairDiag", () => (pairOf(b).n === pairOf(b).m ? [pairOf(b).n] : []))
    .with("primePower", () => {
      const x = num(b);
      if (!(x >= 1)) return [];
      const n = power(x, 2);
      const m = power(x / 2 ** n, 3);
      return 2 ** n * 3 ** m === x ? [{ n, m }] : [];
    })
    .with("sumPair", () => (num(b) >= 0 ? map(range(num(b) + 1), (i) => ({ n: i, m: num(b) - i })) : []))
    .with("absPlus", () => (num(b) >= 1 ? [num(b) - 1, tidy(1 - num(b))] : []))
    .with("halve", () => [2 * num(b), 2 * num(b) + 1])
    .with("table", () => flatMap(rule.table ?? [], (t, i) => (t === num(b) ? [i + 1] : [])))
    .exhaustive();

/** Every boat of `from` that the rule sends to berth b, exactly (no search). */
export const preimages = (rule: SbnRule, from: SbnFleet, b: Elem): Elem[] =>
  uniqBy(filter(candidates(rule, b), (a) => has(from, a) && sameElem(apply(rule, a), b)), keyOf);

/** Two boats of `from` that share a berth: searched among the first `span` boats (all of a small fleet). */
export function collision(rule: SbnRule, from: SbnFleet, span = 64) {
  const boats = map(range(from.kind === "finite" ? shownCount(from, 0) : span), (i) => nth(from, i));
  const firstClash = find(boats, (a) => preimages(rule, from, apply(rule, a)).length > 1);
  if (firstClash === undefined) return null;
  const [a, b] = preimages(rule, from, apply(rule, firstClash));
  return { a, b, target: apply(rule, firstClash) };
}

/** Whether every boat of `from` lands on a berth of `to` (checked on the first `span` boats; exact for small fleets). */
export const landsIn = (rule: SbnRule, from: SbnFleet, to: SbnFleet, span = 64) => {
  const count = from.kind === "finite" ? shownCount(from, 0) : span;
  return find(range(count), (i) => !has(to, apply(rule, nth(from, i)))) === undefined;
};
