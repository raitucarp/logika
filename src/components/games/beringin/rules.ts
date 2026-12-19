import { find, includes, some } from "lodash-es";
import { match, P } from "ts-pattern";
import type { MissKey } from "./task-text";
import { apartPair, below, between, extender, kidsOf, lineOf, sameSet, type Tree } from "./tree";
import type { TaskSpec } from "./types";

/**
 * Pure verdicts: where a seed may be grafted, whether a lantern selection
 * answers a task, and the stars a level earns.
 */

export type Graft = "ok" | "root" | "secondRoot" | "notRoot" | "skip" | "stranger";

/** Grafting `seed` onto a grown knot, or planting it in the soil (`target` null). */
export function graftVerdict(tree: Tree, isRootGrown: boolean, seed: string, target: string | null): Graft {
  const parent = tree.parent[seed];
  return match({ soil: target === null, isRoot: parent === null })
    .with({ soil: true, isRoot: true }, () => "root" as const)
    .with({ soil: true }, () => (isRootGrown ? ("secondRoot" as const) : ("notRoot" as const)))
    .otherwise(() =>
      match(target ?? "")
        .with(parent ?? "", () => "ok" as const)
        .when((x) => below(tree, x, seed), () => "skip" as const)
        .otherwise(() => "stranger" as const)
    );
}

/** Why a lantern selection is wrong (label key and the knots it names), or null when it is right. */
export interface Miss {
  readonly why: MissKey;
  readonly x?: string;
  readonly y?: string;
  readonly z?: string;
}

const firstBad = (picked: string[], good: string[]) => find(picked, (p) => !includes(good, p));

/** A wrong pick p for "the successors of x": itself, too high, below x, or off the line. */
const succMiss = (tree: Tree, x: string, p: string) =>
  match(p)
    .returnType<Miss>()
    .with(x, () => ({ why: "missSelf", x }))
    .when((q) => below(tree, x, q), (q) => ({ why: "missDeep", x, y: q, z: between(tree, x, q) }))
    .when((q) => below(tree, q, x), (q) => ({ why: "missUnder", x, y: q }))
    .otherwise((q) => ({ why: "missApart", x, y: q }));

const parentMiss = (tree: Tree, x: string, p: string) =>
  match(p)
    .returnType<Miss>()
    .with(x, () => ({ why: "missSelfParent", x }))
    .when((q) => below(tree, q, x), (q) => ({ why: "missFar", x, y: q, z: between(tree, q, x) }))
    .when((q) => below(tree, x, q), (q) => ({ why: "missOver", x, y: q }))
    .otherwise((q) => ({ why: "missApart", x, y: q }));

const belowMiss = (tree: Tree, x: string, p: string): Miss =>
  below(tree, x, p) ? { why: "missOver", x, y: p } : { why: "missApart", x, y: p };

/** Successors, the parent, or the line {y | y ≤ x}: the exact set, explained by the first wrong or missing knot. */
export function selectMiss(tree: Tree, task: TaskSpec, picked: string[]) {
  return match(task)
    .returnType<Miss | null>()
    .with({ kind: "successors" }, ({ of: x }) => {
      const good = kidsOf(tree, x);
      const bad = firstBad(picked, good);
      if (bad) return succMiss(tree, x, bad);
      return sameSet(picked, good) ? null : { why: "missMore", x };
    })
    .with({ kind: "parent" }, ({ of: x }) => {
      const good = tree.parent[x];
      const bad = firstBad(picked, good ? [good] : []);
      if (bad) return parentMiss(tree, x, bad);
      return picked.length === 1 ? null : { why: "missNone", x };
    })
    .with({ kind: "below" }, ({ of: x }) => {
      const good = lineOf(tree, x);
      const bad = firstBad(picked, good);
      if (bad) return belowMiss(tree, x, bad);
      const gap = find(good, (g) => !includes(picked, g));
      return match(gap)
        .returnType<Miss | null>()
        .with(P.nullish, () => null)
        .with(x, () => ({ why: "missReflexive", x }))
        .otherwise((z) => ({ why: "missGap", x, z }));
    })
    .otherwise(() => null);
}

/** A lantern string for a branch: a chain, maximal, and not lit before. */
export function branchMiss(tree: Tree, picked: string[], found: string[][]): Miss | null {
  const pair = apartPair(tree, picked);
  if (pair) return { why: "missChain", x: pair[0], y: pair[1] };
  const z = extender(tree, picked);
  if (z) return { why: "missMaximal", z };
  return some(found, (b) => sameSet(b, picked)) ? { why: "missAgain" } : null;
}

/** Three stars up to `limits[0]` faults, two up to `limits[1]`, else one. */
export const starsFor = (faults: number, limits: [number, number] = [0, 1]): 1 | 2 | 3 =>
  match(faults)
    .returnType<1 | 2 | 3>()
    .when(() => faults <= limits[0], () => 3)
    .when(() => faults <= limits[1], () => 2)
    .otherwise(() => 1);
