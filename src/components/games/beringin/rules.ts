import { find, includes, some } from "lodash-es";
import { match, P } from "ts-pattern";
import { apartPair, below, between, extender, kidsOf, lineOf, sameSet, type Tree } from "./tree";
import type { TaskSpec } from "./types";

/**
 * Pure verdicts: where a seed may be grafted, whether a lantern selection
 * answers a task, and the stars a level earns.
 */

export type Graft = "ok" | "root" | "secondRoot" | "notRoot" | "skip" | "stranger";

/** Grafting `seed` onto a grown knot, or planting it in the soil (`target` null). */
export function graftVerdict(t: Tree, rootGrown: boolean, seed: string, target: string | null): Graft {
  const parent = t.parent[seed];
  return match({ soil: target === null, isRoot: parent === null })
    .with({ soil: true, isRoot: true }, () => "root" as const)
    .with({ soil: true }, () => (rootGrown ? ("secondRoot" as const) : ("notRoot" as const)))
    .otherwise(() =>
      match(target ?? "")
        .with(parent ?? "", () => "ok" as const)
        .when((x) => below(t, x, seed), () => "skip" as const)
        .otherwise(() => "stranger" as const)
    );
}

/** Why a lantern selection is wrong (label key and the knots it names), or null when it is right. */
export interface Miss {
  why: string;
  x?: string;
  y?: string;
  z?: string;
}

const firstBad = (picked: string[], good: string[]) => find(picked, (p) => !includes(good, p));

/** A wrong pick p for "the successors of x": itself, too high, below x, or off the line. */
const succMiss = (t: Tree, x: string, p: string): Miss =>
  match(p)
    .with(x, () => ({ why: "missSelf", x }))
    .when((q) => below(t, x, q), (q) => ({ why: "missDeep", x, y: q, z: between(t, x, q) }))
    .when((q) => below(t, q, x), (q) => ({ why: "missUnder", x, y: q }))
    .otherwise((q) => ({ why: "missApart", x, y: q }));

const parentMiss = (t: Tree, x: string, p: string): Miss =>
  match(p)
    .with(x, () => ({ why: "missSelfParent", x }))
    .when((q) => below(t, q, x), (q) => ({ why: "missFar", x, y: q, z: between(t, q, x) }))
    .when((q) => below(t, x, q), (q) => ({ why: "missOver", x, y: q }))
    .otherwise((q) => ({ why: "missApart", x, y: q }));

const belowMiss = (t: Tree, x: string, p: string): Miss =>
  below(t, x, p) ? { why: "missOver", x, y: p } : { why: "missApart", x, y: p };

/** Successors, the parent, or the line {y | y ≤ x}: the exact set, explained by the first wrong or missing knot. */
export function selectMiss(t: Tree, task: TaskSpec, picked: string[]): Miss | null {
  return match(task)
    .with({ kind: "successors" }, ({ of: x }) => {
      const good = kidsOf(t, x);
      const bad = firstBad(picked, good);
      if (bad) return succMiss(t, x, bad);
      return sameSet(picked, good) ? null : { why: "missMore", x };
    })
    .with({ kind: "parent" }, ({ of: x }) => {
      const good = t.parent[x];
      const bad = firstBad(picked, good ? [good] : []);
      if (bad) return parentMiss(t, x, bad);
      return picked.length === 1 ? null : { why: "missNone", x };
    })
    .with({ kind: "below" }, ({ of: x }) => {
      const good = lineOf(t, x);
      const bad = firstBad(picked, good);
      if (bad) return belowMiss(t, x, bad);
      const gap = find(good, (g) => !includes(picked, g));
      return match(gap)
        .with(P.nullish, () => null)
        .with(x, () => ({ why: "missReflexive", x }))
        .otherwise((z) => ({ why: "missGap", x, z }));
    })
    .otherwise(() => null);
}

/** A lantern string for a branch: a chain, maximal, and not lit before. */
export function branchMiss(t: Tree, picked: string[], found: string[][]): Miss | null {
  const pair = apartPair(t, picked);
  if (pair) return { why: "missChain", x: pair[0], y: pair[1] };
  const z = extender(t, picked);
  if (z) return { why: "missMaximal", z };
  return some(found, (b) => sameSet(b, picked)) ? { why: "missAgain" } : null;
}

/** Three stars up to `limits[0]` faults, two up to `limits[1]`, else one. */
export const starsFor = (faults: number, limits: [number, number] = [0, 1]): 1 | 2 | 3 =>
  faults <= limits[0] ? 3 : faults <= limits[1] ? 2 : 1;
