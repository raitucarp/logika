import { filter, find, flatMap, groupBy, map, orderBy, range, values } from "lodash-es";
import { match } from "ts-pattern";
import type { EnmRuleId, EnmTargetId } from "@/data/schema/enumeration-lab";
import { inTarget, isFunctionRule, positionOf, ruleValue } from "./enm-math";

/** How far the checks look for a witness; every rule of the lab shows its flaw well before this. */
export const SEARCH = 60;

export type EnmCover =
  | { kind: "ok" }
  | { kind: "missing"; x: number }
  | { kind: "late"; x: number; k: number }
  | { kind: "noFirst" };

export interface EnmReading {
  /** The list has a first turn. */
  readonly isFirst: boolean;
  /** The first door called that is not in A (null: everyone called is in A). */
  readonly stray: { x: number; n: number | null } | null;
  readonly cover: EnmCover;
  /** Doors called more than once among the first turns, with their turns. */
  readonly repeats: { x: number; ns: number[] }[];
  /** An enumeration of A: a first turn, only members of A, every member at a finite turn. */
  readonly isOk: boolean;
}

/** Members of A near the staircase, nearest first (right wing before left at equal distance). */
export const candidates = (target: EnmTargetId) =>
  filter(flatMap(range(0, SEARCH + 1), (d) => (d === 0 ? [0] : [d, -d])), (x) => inTarget(target, x));

const strayOf = (rule: EnmRuleId, target: EnmTargetId) => {
  if (isFunctionRule(rule)) {
    const n = find(range(1, SEARCH + 1), (m) => !inTarget(target, ruleValue(rule, m)));
    return n === undefined ? null : { x: ruleValue(rule, n), n };
  }
  /** Bue Itak's two orders call exactly the doors 1, 2, 3, … */
  const x = find(range(1, SEARCH + 1), (d) => !inTarget(target, d));
  if (x === undefined) return null;
  const at = positionOf(rule, x);
  return { x, n: at.kind === "found" ? at.n : null };
};

const coverOf = (rule: EnmRuleId, target: EnmTargetId): EnmCover => {
  if (rule === "countdown") return { kind: "noFirst" };
  const hit = find(
    map(candidates(target), (x) => ({ x, at: positionOf(rule, x) })),
    ({ at }) => at.kind !== "found"
  );
  if (!hit) return { kind: "ok" };
  return match(hit.at)
    .with({ kind: "late" }, ({ k }): EnmCover => ({ kind: "late", x: hit.x, k }))
    .otherwise((): EnmCover => ({ kind: "missing", x: hit.x }));
};

const repeatsOf = (rule: EnmRuleId, upTo: number) => {
  if (!isFunctionRule(rule)) return [];
  const turns = map(range(1, upTo + 1), (n) => ({ n, x: ruleValue(rule, n) }));
  const groups = filter(values(groupBy(turns, "x")), (g) => g.length > 1);
  return orderBy(map(groups, (g) => ({ x: g[0].x, ns: map(g, "n") })), ({ ns }) => ns[0]);
};

/** Reads a calling order against a set of families: the three conditions of an enumeration, and repetitions. */
export function readOrder(rule: EnmRuleId, target: EnmTargetId, upTo: number): EnmReading {
  const isFirst = rule !== "countdown";
  const stray = strayOf(rule, target);
  const cover = coverOf(rule, target);
  return { isFirst, stray, cover, repeats: repeatsOf(rule, upTo), isOk: isFirst && stray === null && cover.kind === "ok" };
}
