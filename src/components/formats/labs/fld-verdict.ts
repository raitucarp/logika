import { every, filter, findIndex, flatMap, fromPairs, includes, map, memoize, size, some } from "lodash-es";
import type { FldConclusions, FldLawId } from "@/data/schema/ordered-fields-lab";
import { LAW_ORDER, ORDER_LAWS, RING_LAWS, inspect, type FldCheck } from "./fld-laws";
import type { FldStructure } from "./fld-systems";

/** Every arrangement of a list (n! of them). */
export const permutations = <T>(list: T[]): T[][] =>
  size(list) <= 1 ? [list] : flatMap(list, (x, i) => map(permutations(filter(list, (_, j) => j !== i)), (rest) => [x, ...rest]));

/**
 * For a clock: of all n! ways to line up its hours as a total order, how many keep a ≤ b ⇒ a + c ≤ b + c?
 * (None does, for any clock: starting from 0 < 1 and adding 1 again and again climbs back round to 0 < 0.)
 */
export const compatibleOrders = memoize((s: FldStructure) => {
  if (!s.modulus) return null;
  const orders = permutations(s.window);
  const passes = (order: typeof s.window) => {
    const rank = (x: { n: number }) => findIndex(order, (y) => y.n === x.n);
    return every(s.window, (a) => every(s.window, (b) => rank(a) > rank(b) || every(s.window, (c) => rank(s.add(a, c)) <= rank(s.add(b, c)))));
  };
  return { ok: size(filter(orders, passes)), total: size(orders) };
}, (s: FldStructure) => s.id);

/** All thirteen checks of one system, keyed by law. */
export const inspectAll = (s: FldStructure): Record<FldLawId, FldCheck> =>
  fromPairs(map(LAW_ORDER, (law) => [law, inspect(s, law)])) as Record<FldLawId, FldCheck>;

/**
 * What the checklist says about the system: still waiting for proofs, not a commutative ring (with the failing
 * ring laws), a ring that cannot be ordered with or without inverses, an ordered ring, or an ordered field.
 */
export function conclusionOf(checks: Record<FldLawId, FldCheck>, proven: boolean): { key: keyof FldConclusions; failing: FldLawId[]; waiting: number } {
  const waiting = size(filter(LAW_ORDER, (law) => checks[law].status === "window" && !proven));
  const failing = filter(LAW_ORDER, (law) => includes(["fail", "none"], checks[law].status));
  const ringFails = filter(RING_LAWS, (law) => includes(failing, law));
  const ordered = !some(ORDER_LAWS, (law) => includes(failing, law));
  const inverse = !includes(failing, "invMul");
  if (size(ringFails) > 0) return { key: "notRing", failing: ringFails, waiting };
  const key: keyof FldConclusions = ordered ? (inverse ? "orderedField" : "orderedRing") : inverse ? "fieldUnordered" : "ringOnly";
  return { key: waiting > 0 ? "pending" : key, failing, waiting };
}
