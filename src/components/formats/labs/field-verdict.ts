import { constant, every, filter, findIndex, flatMap, includes, map, memoize, size, some } from "lodash-es";
import { match } from "ts-pattern";
import type { FieldConclusions, FieldLawId } from "@/data/schema/ordered-fields-lab";
import { LAW_ORDER, ORDER_LAWS, RING_LAWS, inspect } from "./field-laws";
import { type FieldCheck } from "./field-law-types";
import type { FieldStructure } from "./field-systems";
import type { Fraction } from "./field-math";

/** Every arrangement of a list (n! of them). */
export const permutations = <Value>(list: Value[]): Value[][] => {
  const permuteAfterFirst = (x: Value, index: number) => {
    const isNotIndex = (_: Value, otherIndex: number) => otherIndex !== index;
    const prependFirst = (rest: Value[]) => [x, ...rest];
    return map(permutations(filter(list, isNotIndex)), prependFirst);
  };
  return size(list) <= 1 ? [list] : flatMap(list, permuteAfterFirst);
};

interface RankX {
  numerator: number;
}

const countCompatibleOrders = (structure: FieldStructure) => {
  if (!structure.modulus) return null;
  const orders = permutations(structure.window);
  const passes = (order: typeof structure.window) => {
    const rank = (x: RankX) => {
      const isNumerator = ({ numerator }: Fraction) => numerator === x.numerator;
      return findIndex(order, isNumerator);
    };
    const keepsOrderWhenAdding = (fraction: Fraction) => {
      const keepsOrderAgainstOther = (otherFraction: Fraction) => {
        const isRankBelowRank = (anotherFraction: Fraction) =>
          rank(structure.add(fraction, anotherFraction)) <= rank(structure.add(otherFraction, anotherFraction));
        return rank(fraction) > rank(otherFraction) || every(structure.window, isRankBelowRank);
      };
      return every(structure.window, keepsOrderAgainstOther);
    };
    return every(structure.window, keepsOrderWhenAdding);
  };
  return { ok: size(filter(orders, passes)), total: size(orders) };
};
const readStructureId = ({ id }: FieldStructure) => id;

/**
 * For a clock: of all n! ways to line up its hours as a total order, how many keep a ≤ b ⇒ a + c ≤ b + c?
 * (None does, for any clock: starting from 0 < 1 and adding 1 again and again climbs back round to 0 < 0.)
 */
export const compatibleOrders = memoize(countCompatibleOrders, readStructureId);

/** All thirteen checks of one system, keyed by law. */
export function inspectAll(structure: FieldStructure): Record<FieldLawId, FieldCheck> {
  const check = (law: FieldLawId) => inspect(structure, law);
  return {
    assocAdd: check("assocAdd"),
    assocMul: check("assocMul"),
    commAdd: check("commAdd"),
    commMul: check("commMul"),
    idAdd: check("idAdd"),
    idMul: check("idMul"),
    invAdd: check("invAdd"),
    distrib: check("distrib"),
    total: check("total"),
    ordAdd: check("ordAdd"),
    ordMul: check("ordMul"),
    invMul: check("invMul"),
    complete: check("complete"),
  };
}

/**
 * What the checklist says about the system: still waiting for proofs, not a commutative ring (with the failing
 * ring laws), a ring that cannot be ordered with or without inverses, an ordered ring, or an ordered field.
 */
export function conclusionOf(
  checks: Record<FieldLawId, FieldCheck>,
  isProven: boolean
): { key: keyof FieldConclusions; failing: FieldLawId[]; waiting: number } {
  const isAwaitingProof = (law: FieldLawId) => checks[law].status === "window" && !isProven;
  const waiting = size(filter(LAW_ORDER, isAwaitingProof));
  const isFailedLaw = (law: FieldLawId) => includes(["fail", "none"], checks[law].status);
  const failing = filter(LAW_ORDER, isFailedLaw);
  const isInFailing = (law: FieldLawId) => includes(failing, law);
  const ringFails = filter(RING_LAWS, isInFailing);
  const isOrdered = !some(ORDER_LAWS, isInFailing);
  const hasInverse = !includes(failing, "invMul");
  if (size(ringFails) > 0) return { key: "notRing", failing: ringFails, waiting };
  const key = match({ isOrdered, hasInverse })
    .returnType<keyof FieldConclusions>()
    .with({ isOrdered: true, hasInverse: true }, constant("orderedField"))
    .with({ isOrdered: true }, constant("orderedRing"))
    .with({ hasInverse: true }, constant("fieldUnordered"))
    .otherwise(constant("ringOnly"));
  return { key: waiting > 0 ? "pending" : key, failing, waiting };
}
