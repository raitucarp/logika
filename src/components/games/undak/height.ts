import { every, filter, flatMap, includes, map, reduce, some, sortBy, sumBy, uniq, uniqBy } from "lodash-es";
import { match } from "ts-pattern";
import { impossible, need, type Order } from "./rules";

/**
 * The lowest punden the elders' rules allow: stones that must be tied form
 * one unit, a unit may rise only after every unit below it stands, and a
 * terrace holds at most `width` stones. A breadth-first search over the sets
 * of units already standing finds the fewest terraces (n ≤ 8, so tiny).
 */

interface Unit {
  readonly members: string[];
  readonly below: number[];
}

/** Tie classes (only a preorder ties different stones) with the units that must stand lower. */
export function unitsOf(order: Order): Unit[] {
  const { ids } = order;
  const classes = uniqBy(
    map(ids, (x) => sortBy(filter(ids, (y) => y === x || need(order, x, y) === "tie"))),
    (c) => c.join("|")
  );
  return map(classes, (c) => ({
    members: c,
    below: filter(
      map(classes, (_, index) => index),
      (j) => some2(classes[j], c, (v, u) => need(order, v, u) === "below")
    ),
  }));
}

const some2 = (as: string[], bs: string[], f: (a: string, b: string) => boolean) => some(as, (a) => some(bs, (b) => f(a, b)));

const bit = (index: number) => 1 << index;

/** Every non-empty choice of available units whose stones fit one terrace. */
function choices(units: Unit[], avail: number[], width: number): number[] {
  const subsets = reduce(avail, (acc: number[][], u) => [...acc, ...map(acc, (s) => [...s, u])], [[]]);
  const fitting = filter(subsets, (subset) => subset.length > 0 && sumBy(subset, (u) => units[u].members.length) <= width);
  return map(fitting, (s) => reduce(s, (mask, u) => mask | bit(u), 0));
}

/** Fewest terraces that hold every stone, or null when no punden can satisfy the rules. */
export function minHeight(order: Order, width: number): number | null {
  if (impossible(order)) return null;
  const units = unitsOf(order);
  const full = bit(units.length) - 1;
  const next = (mask: number) => {
    const avail = filter(
      map(units, (_, index) => index),
      (index) => !(mask & bit(index)) && every(units[index].below, (j) => !!(mask & bit(j)))
    );
    return map(choices(units, avail, width), (choice) => mask | choice);
  };
  const go = (frontier: number[], depth: number): number | null =>
    match(frontier)
      .when(() => includes(frontier, full), () => depth)
      .when(() => depth > order.ids.length || frontier.length === 0, () => null)
      .otherwise(() => go(uniq(flatMap(frontier, next)), depth + 1));
  return go([0], 0);
}
