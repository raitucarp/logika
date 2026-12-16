import { find, flatMap, map, range } from "lodash-es";
import { match } from "ts-pattern";
import { addQ, cmpQ, eqQ, mulQ, numQ, parseQ, q, type Q } from "./q";
import { below, cmpSurd, markAtOrAbove, parseSurd, rat, type Surd } from "./surd";
import type { Clause, MarkSetSpec } from "./types";

/**
 * Sets of marks on a post, as Om Ilyas proposes them or as a rule valve
 * reads them, and the three clauses of a cut: never empty and never the
 * whole post, closed downwards (water fills from the bottom, no dry mark
 * under a wet one), and no highest wet mark. `clauseOf` names the first
 * clause a set breaks ("ok" when it is a cut); `valueOf` gives the height
 * of a cut. Windows: the nine marks a post shows at a zoom.
 */

const isSquare = (n: number) => Number.isInteger(Math.sqrt(n));
const sq = (x: Q) => mulQ(x, x);

/** Is the mark q in the set? */
export function has(set: MarkSetSpec, x: Q): boolean {
  return match(set)
    .with({ kind: "below" }, (s) => below(x, parseSurd(s.at)))
    .with({ kind: "upto" }, (s) => cmpQ(x, parseQ(s.at)) <= 0)
    .with({ kind: "none" }, () => false)
    .with({ kind: "all" }, () => true)
    .with({ kind: "hole" }, (s) => below(x, parseSurd(s.at)) && !eqQ(x, parseQ(s.gap)))
    .with({ kind: "band" }, (s) => cmpQ(parseQ(s.lo), x) < 0 && below(x, parseSurd(s.at)))
    .with({ kind: "plus" }, (s) => below(x, parseSurd(s.at)) || eqQ(x, parseQ(s.extra)))
    .with({ kind: "square" }, (s) => (s.neg === true && x.n < 0) || cmpQ(sq(x), q(s.n)) < (s.le ? 1 : 0))
    .exhaustive();
}

/** The first clause of a cut the set breaks, or "ok". */
export function clauseOf(set: MarkSetSpec): Clause {
  return match(set)
    .with({ kind: "below" }, () => "ok" as const)
    .with({ kind: "upto" }, () => "top" as const)
    .with({ kind: "none" }, () => "empty" as const)
    .with({ kind: "all" }, () => "whole" as const)
    .with({ kind: "hole" }, { kind: "band" }, { kind: "plus" }, () => "gap" as const)
    .with({ kind: "square" }, (s) => (!s.neg ? "gap" : isSquare(s.n) && s.le ? "top" : "ok"))
    .exhaustive();
}

/** The height of a cut (call only when `clauseOf` says "ok"). */
export function valueOf(set: MarkSetSpec): Surd {
  return match(set)
    .with({ kind: "square" }, (s) => (isSquare(s.n) ? rat(q(Math.sqrt(s.n))) : { a: q(0), b: q(1), n: s.n }))
    .with({ kind: "below" }, (s) => parseSurd(s.at))
    .otherwise(() => rat(q(0)));
}

/** The mark of the grid step s nearest to a height (only for centring a window). */
const nearest = (v: number, s: Q) => mulQ(q(Math.round(v / numQ(s))), s);

/**
 * The marks a post shows (nine on wide screens, five on tall ones): at zoom 0
 * of a wide screen the level's base window from `base` upwards, otherwise a
 * window centred on `focus` with the zoom's step.
 */
export function windowOf(grid: Q[], zoom: number, base: Q, focus: number, count = 9): Q[] {
  const s = grid[Math.min(zoom, grid.length - 1)];
  const from = zoom === 0 && count === 9 ? base : addQ(nearest(focus, s), mulQ(q(-Math.floor(count / 2)), s));
  return map(range(count), (i) => addQ(from, mulQ(q(i), s)));
}

/**
 * A mark in [lo, hi): submerged under hi but not under lo. It is taken from
 * the coarsest grid of the level that has one, then from finer tenths, so the
 * player can find it on the post; null when lo ≥ hi.
 */
export function witness(lo: Surd, hi: Surd, grid: Q[]): Q | null {
  if (cmpSurd(lo, hi) >= 0) return null;
  const steps = [...grid, ...flatMap(range(1, 7), (k) => [q(1, 10 ** k), q(1, 2 ** (k + 4))])];
  const hits = map(steps, (s) => markAtOrAbove(lo, s));
  return find(hits, (m) => below(m, hi)) ?? null;
}
