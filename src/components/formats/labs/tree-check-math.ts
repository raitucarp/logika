import { constant, filter, find, flatMap, includes, indexOf, map, reject, some, sortBy } from "lodash-es";
import { match } from "ts-pattern";
import type { TreeConditionId, TreesLink } from "@/data/schema/trees-lab";
import type { ConditionStatus, ConditionVerdict, LessOrEqual, TreeReport, TreeWitness } from "./tree-check-types";

export function orderOf(links: TreesLink[]): LessOrEqual {
  const reach = (x: string, y: string, seen: string[]): boolean => {
    const climbsToTarget = ({ to }: TreesLink) => !includes(seen, to) && reach(to, y, [...seen, to]);
    return x === y || some(filter(links, { from: x }), climbsToTarget);
  };
  return (x, y) => reach(x, y, [x]);
}

export const CONDITION_ORDER: TreeConditionId[] = ["partial", "root", "chain"];

const pairsOf = (ids: string[]): [string, string][] => {
  const createPair = (x: string, index: number) => {
    const pairWithLaterKnot = (y: string): [string, string] => [x, y];
    return map(ids.slice(index + 1), pairWithLaterKnot);
  };
  return flatMap(ids, createPair);
};

/** Reflexive and transitive come for free; antisymmetry breaks when two knots climb to each other. */
const cycleWitness = (ids: string[], lessOrEqual: LessOrEqual): TreeWitness | null => {
  const climbsBothWays = ([x, y]: [string, string]) => lessOrEqual(x, y) && lessOrEqual(y, x);
  const pair = find(pairsOf(ids), climbsBothWays);
  return pair ? { kind: "cycle", x: pair[0], y: pair[1] } : null;
};

/** Knots with nothing strictly below them. With one such knot it lies below every knot: the root. */
export const minimalKnots = (ids: string[], lessOrEqual: LessOrEqual) => {
  const isMinimalKnot = (x: string) => {
    const liesStrictlyBelow = (y: string) => y !== x && lessOrEqual(y, x);
    return !some(ids, liesStrictlyBelow);
  };
  return filter(ids, isMinimalKnot);
};

const rootWitness = (ids: string[], lessOrEqual: LessOrEqual): TreeWitness | null => {
  const [x, y] = minimalKnots(ids, lessOrEqual);
  return y === undefined || x === undefined ? null : { kind: "twoRoots", x, y };
};

/** {y : y ≤ x} must be well-ordered; in a finite tree that means any two of them compare. */
const chainWitness = (ids: string[], lessOrEqual: LessOrEqual): TreeWitness | null => {
  const findAncestorGap = (x: string) => {
    const liesStrictlyBelow = (y: string) => y !== x && lessOrEqual(y, x);
    const below = filter(ids, liesStrictlyBelow);
    const isIncomparablePair = ([y, z]: [string, string]) => !lessOrEqual(y, z) && !lessOrEqual(z, y);
    const gap = find(pairsOf(below), isIncomparablePair);
    return gap ? [{ kind: "twoAncestors" as const, x, y: gap[0], z: gap[1] }] : [];
  };
  const hits = flatMap(ids, findAncestorGap);
  return hits[0] ?? null;
};

const WITNESSES: Record<TreeConditionId, (ids: string[], lessOrEqual: LessOrEqual) => TreeWitness | null> = {
  partial: cycleWitness,
  root: rootWitness,
  chain: chainWitness,
};

const isNotHeld = ({ status }: ConditionVerdict) => status !== "holds";

/** Checks the demands in the order of the definition; once one breaks, the rest wait. */
export function treeReport(ids: string[], links: TreesLink[]): TreeReport {
  const lessOrEqual = orderOf(links);
  const checkNextCondition = (accumulator: ConditionVerdict[], id: TreeConditionId): ConditionVerdict[] => {
    const isBlocked = some(accumulator, isNotHeld);
    const witness = isBlocked ? null : WITNESSES[id](ids, lessOrEqual);
    const status = match({ isBlocked, isBroken: witness !== null })
      .returnType<ConditionStatus>()
      .with({ isBlocked: true }, constant("pending"))
      .with({ isBroken: true }, constant("breaks"))
      .otherwise(constant("holds"));
    return [...accumulator, { id, status, witness }];
  };
  const verdicts = CONDITION_ORDER.reduce<ConditionVerdict[]>(checkNextCondition, []);
  const isRootFound = some(verdicts, { id: "root", status: "holds" });
  return {
    verdicts,
    lessOrEqual,
    root: isRootFound ? (minimalKnots(ids, lessOrEqual)[0] ?? null) : null,
    isTree: !some(verdicts, isNotHeld),
  };
}

/** Number of pairs ⟨x, y⟩ with x ≤ y. */
export const orderSize = (ids: string[], lessOrEqual: LessOrEqual) => {
  const compareWithEveryKnot = (x: string) => {
    const isBelowOrSame = (y: string) => lessOrEqual(x, y);
    return map(ids, isBelowOrSame);
  };
  return filter(flatMap(ids, compareWithEveryKnot)).length;
};

/** A drawn line u → v is only a shortcut when some z sits strictly between: u < z < v. */
export const isShortcut = (ids: string[], lessOrEqual: LessOrEqual, { from, to }: TreesLink) => {
  const liesStrictlyBetween = (z: string) =>
    z !== from &&
    z !== to &&
    lessOrEqual(from, z) &&
    lessOrEqual(z, to) &&
    !lessOrEqual(z, from) &&
    !lessOrEqual(to, z);
  return some(ids, liesStrictlyBetween);
};

export const sameLink = ({ from, to }: TreesLink, link: TreesLink) => from === link.from && to === link.to;

/** Adds the line from x up to y if absent, removes it if present; keeps the list in knot order. */
export function toggleLink(ids: string[], links: TreesLink[], x: string, y: string): TreesLink[] {
  const isHit = some(links, { from: x, to: y });
  const next = isHit ? reject(links, { from: x, to: y }) : [...links, { from: x, to: y }];
  const measureLinkOrder = ({ from, to }: TreesLink) => indexOf(ids, from) * ids.length + indexOf(ids, to);
  return sortBy(next, measureLinkOrder);
}
