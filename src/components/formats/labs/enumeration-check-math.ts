import { filter, find, flatMap, groupBy, map, orderBy, range, values } from "lodash-es";
import { match } from "ts-pattern";
import type { EnumerationRuleId, EnumerationTargetId } from "@/data/schema/enumeration-lab";
import { inTarget, isFunctionRule, positionOf, ruleValue } from "./enumeration-math";
import type { EnumerationPosition } from "./enumeration-math";

interface IsNotFoundInput {
  at: EnumerationPosition;
}

interface WhenLateInput {
  lateRank: number;
}

interface Group {
  index: number;
  x: number;
}

interface ReadFirstTurnInput {
  turns: number[];
}

/** How far the checks look for a witness; every rule of the lab shows its flaw well before this. */
export const SEARCH = 60;

export type EnumerationCover =
  { kind: "ok" } | { kind: "missing"; x: number } | { kind: "late"; x: number; lateRank: number } | { kind: "noFirst" };

export interface EnumerationReading {
  /** The list has a first turn. */
  readonly isFirst: boolean;
  /** The first door called that is not in A (null: everyone called is in A). */
  readonly stray: { x: number; turn: number | null } | null;
  readonly cover: EnumerationCover;
  /** Doors called more than once among the first turns, with their turns. */
  readonly repeats: { x: number; turns: number[] }[];
  /** An enumeration of A: a first turn, only members of A, every member at a finite turn. */
  readonly isOk: boolean;
}

const createCandidate = (index: number) => (index === 0 ? [0] : [index, -index]);

/** Members of A near the staircase, nearest first (right wing before left at equal distance). */
export const candidates = (target: EnumerationTargetId) => {
  const isInTarget = (x: number) => inTarget(target, x);
  return filter(flatMap(range(0, SEARCH + 1), createCandidate), isInTarget);
};

const strayOf = (rule: EnumerationRuleId, target: EnumerationTargetId) => {
  if (isFunctionRule(rule)) {
    const callsOutsideTarget = (index: number) => !inTarget(target, ruleValue(rule, index));
    const turn = find(range(1, SEARCH + 1), callsOutsideTarget);
    return turn === undefined ? null : { x: ruleValue(rule, turn), turn };
  }
  const isOutsideTarget = (index: number) => !inTarget(target, index);
  /** Bue Itak's two orders call exactly the doors 1, 2, 3, … */
  const x = find(range(1, SEARCH + 1), isOutsideTarget);
  if (x === undefined) return null;
  const at = positionOf(rule, x);
  return { x, turn: at.kind === "found" ? at.turn : null };
};

const isNotFound = ({ at }: IsNotFoundInput) => at.kind !== "found";

const coverOf = (rule: EnumerationRuleId, target: EnumerationTargetId): EnumerationCover => {
  if (rule === "countdown") return { kind: "noFirst" };
  const locateCandidate = (x: number) => ({ x, at: positionOf(rule, x) });
  const hit = find(map(candidates(target), locateCandidate), isNotFound);
  if (!hit) return { kind: "ok" };
  const whenLate = ({ lateRank }: WhenLateInput): EnumerationCover => ({ kind: "late", x: hit.x, lateRank });
  const otherwiseMissing = (): EnumerationCover => ({ kind: "missing", x: hit.x });
  return match(hit.at).with({ kind: "late" }, whenLate).otherwise(otherwiseMissing);
};

const isLengthAboveOne = (group: Group[]) => group.length > 1;
const createRepeat = (group: Group[]) => ({ x: group[0].x, turns: map(group, "index") });
const readFirstTurn = ({ turns }: ReadFirstTurnInput) => turns[0];

const repeatsOf = (rule: EnumerationRuleId, upTo: number) => {
  if (!isFunctionRule(rule)) return [];
  const createTurn = (index: number) => ({ index, x: ruleValue(rule, index) });
  const turns = map(range(1, upTo + 1), createTurn);
  const groups = filter(values(groupBy(turns, "x")), isLengthAboveOne);
  return orderBy(map(groups, createRepeat), readFirstTurn);
};

/** Reads a calling order against a set of families: the three conditions of an enumeration, and repetitions. */
export function readOrder(rule: EnumerationRuleId, target: EnumerationTargetId, upTo: number): EnumerationReading {
  const isFirst = rule !== "countdown";
  const stray = strayOf(rule, target);
  const cover = coverOf(rule, target);
  return {
    isFirst,
    stray,
    cover,
    repeats: repeatsOf(rule, upTo),
    isOk: isFirst && stray === null && cover.kind === "ok",
  };
}
