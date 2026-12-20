import { constant, find, includes, some } from "lodash-es";
import { match, P } from "ts-pattern";
import type { MissKey } from "./task-text";
import { apartPair, below, between, extender, kidsOf, lineOf, sameSet, type Tree } from "./tree";
import type { TaskSpecification } from "./types";
import { firstBad, otherwiseStranger, whenBelowSeed, whenSoilAndRoot, whenTrueParent } from "./rules-helpers";

interface WhenSuccessorsInput {
  of: string;
}

/**
 * Pure verdicts: where a seed may be grafted, whether a lantern selection
 * answers a task, and the stars a level earns.
 */

export type Graft = "ok" | "root" | "secondRoot" | "notRoot" | "skip" | "stranger";

/** Grafting `seed` onto a grown knot, or planting it in the soil (`target` null). */
export function graftVerdict(tree: Tree, isRootGrown: boolean, seed: string, target: string | null): Graft {
  const parent = tree.parent[seed];
  const whenSoil = () => (isRootGrown ? ("secondRoot" as const) : ("notRoot" as const));
  const otherwiseJudgeTarget = () => {
    const isBelowSeed = (x: string) => below(tree, x, seed);
    return match(target ?? "")
      .with(parent ?? "", whenTrueParent)
      .when(isBelowSeed, whenBelowSeed)
      .otherwise(otherwiseStranger);
  };
  return match({ soil: target === null, isRoot: parent === null })
    .with({ soil: true, isRoot: true }, whenSoilAndRoot)
    .with({ soil: true }, whenSoil)
    .otherwise(otherwiseJudgeTarget);
}

/** Why a lantern selection is wrong (label key and the knots it names), or null when it is right. */
export interface Miss {
  readonly why: MissKey;
  readonly x?: string;
  readonly y?: string;
  readonly z?: string;
}

/** A wrong pick p for "the successors of x": itself, too high, below x, or off the line. */
const successorMiss = (tree: Tree, x: string, pickedId: string) => {
  const whenPickedItself = (): Miss => ({ why: "missSelf", x });
  const isAboveKnot = (candidateId: string): boolean => below(tree, x, candidateId);
  const whenTooHigh = (candidateId: string): Miss => ({
    why: "missDeep",
    x,
    y: candidateId,
    z: between(tree, x, candidateId),
  });
  const isBelowKnot = (candidateId: string): boolean => below(tree, candidateId, x);
  const whenUnderKnot = (candidateId: string): Miss => ({ why: "missUnder", x, y: candidateId });
  const otherwiseApart = (candidateId: string): Miss => ({ why: "missApart", x, y: candidateId });
  return match(pickedId)
    .returnType<Miss>()
    .with(x, whenPickedItself)
    .when(isAboveKnot, whenTooHigh)
    .when(isBelowKnot, whenUnderKnot)
    .otherwise(otherwiseApart);
};

const parentMiss = (tree: Tree, x: string, pickedId: string) => {
  const whenPickedItselfAsParent = (): Miss => ({ why: "missSelfParent", x });
  const isBelowKnot = (candidateId: string): boolean => below(tree, candidateId, x);
  const whenTooFarBelow = (candidateId: string): Miss => ({
    why: "missFar",
    x,
    y: candidateId,
    z: between(tree, candidateId, x),
  });
  const isAboveKnot = (candidateId: string): boolean => below(tree, x, candidateId);
  const whenOverKnot = (candidateId: string): Miss => ({ why: "missOver", x, y: candidateId });
  const otherwiseApart = (candidateId: string): Miss => ({ why: "missApart", x, y: candidateId });
  return match(pickedId)
    .returnType<Miss>()
    .with(x, whenPickedItselfAsParent)
    .when(isBelowKnot, whenTooFarBelow)
    .when(isAboveKnot, whenOverKnot)
    .otherwise(otherwiseApart);
};

const belowMiss = (tree: Tree, x: string, pickedId: string): Miss =>
  below(tree, x, pickedId) ? { why: "missOver", x, y: pickedId } : { why: "missApart", x, y: pickedId };

/** Successors, the parent, or the line {y | y ≤ x}: the exact set, explained by the first wrong or missing knot. */
export function selectMiss(tree: Tree, task: TaskSpecification, picked: string[]) {
  const whenSuccessors = ({ of: x }: WhenSuccessorsInput): Miss | null => {
    const good = kidsOf(tree, x);
    const bad = firstBad(picked, good);
    if (bad) return successorMiss(tree, x, bad);
    return sameSet(picked, good) ? null : { why: "missMore", x };
  };
  const whenParent = ({ of: x }: WhenSuccessorsInput): Miss | null => {
    const good = tree.parent[x];
    const bad = firstBad(picked, good ? [good] : []);
    if (bad) return parentMiss(tree, x, bad);
    return picked.length === 1 ? null : { why: "missNone", x };
  };
  const whenBelow = ({ of: x }: WhenSuccessorsInput): Miss | null => {
    const good = lineOf(tree, x);
    const bad = firstBad(picked, good);
    if (bad) return belowMiss(tree, x, bad);
    const isMissingKnot = (knotId: string) => !includes(picked, knotId);
    const gap = find(good, isMissingKnot);
    const whenKnotItselfMissing = (): Miss | null => ({ why: "missReflexive", x });
    const otherwiseGapInLine = (z: string): Miss | null => ({ why: "missGap", x, z });
    return match(gap)
      .returnType<Miss | null>()
      .with(P.nullish, constant(null))
      .with(x, whenKnotItselfMissing)
      .otherwise(otherwiseGapInLine);
  };
  return match(task)
    .returnType<Miss | null>()
    .with({ kind: "successors" }, whenSuccessors)
    .with({ kind: "parent" }, whenParent)
    .with({ kind: "below" }, whenBelow)
    .otherwise(constant(null));
}

/** A lantern string for a branch: a chain, maximal, and not lit before. */
export function branchMiss(tree: Tree, picked: string[], found: string[][]): Miss | null {
  const pair = apartPair(tree, picked);
  if (pair) return { why: "missChain", x: pair[0], y: pair[1] };
  const z = extender(tree, picked);
  if (z) return { why: "missMaximal", z };
  const isSameBranch = (foundBranch: string[]) => sameSet(foundBranch, picked);
  return some(found, isSameBranch) ? { why: "missAgain" } : null;
}

/** Three stars up to `limits[0]` faults, two up to `limits[1]`, else one. */
export const starsFor = (faults: number, limits: [number, number] = [0, 1]): 1 | 2 | 3 => {
  const isWithinThreeStars = () => faults <= limits[0];
  const isWithinTwoStars = () => faults <= limits[1];
  return match(faults)
    .returnType<1 | 2 | 3>()
    .when(isWithinThreeStars, constant(3))
    .when(isWithinTwoStars, constant(2))
    .otherwise(constant(1));
};
