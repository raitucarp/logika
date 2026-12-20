import { constant, every, filter, fromPairs, map, mapValues, toPairs } from "lodash-es";
import { match } from "ts-pattern";
import { clauseOf, valueOf } from "./marks";
import { ZERO } from "./fractions";
import { addSurd, compareSurd, equalSurd, maxSurd, parseSurd, otherRational, type Surd } from "./surd";
import type { Clause, Specification, Tool, Value, MarkSetSpecification, Basin } from "./types";

interface WhenRainInput {
  basin: string;
  by: string;
}

interface WhenGateInput {
  basin: string;
  at: string;
}

interface WhenPourInput {
  from: string;
  to: string;
}

interface WhenValveInput {
  rule: MarkSetSpecification;
  basin: string;
}

interface IsTargetMissedInput {
  now: Surd;
  want: Surd;
}

/**
 * Pure rules of the gauge. A basin's water is a height v; its wet marks are
 * the cut {q : q < v}. Rain adds a depth (α + r), a gate drains down to its
 * sill p and leaves p dry at the surface (p_ℝ = {q : q < p}), pouring one
 * basin into another of the same size adds the two levels and leaves the
 * first at 0 (its marks in the mud stay below the line: 0_ℝ, not ∅), and a
 * rule valve fills exactly the marks of its rule when that rule is a cut.
 * A flood rope belongs at the union of the season's wet marks: the highest
 * day, or nowhere when the water rose without end.
 */

export type Levels = Record<string, Surd>;

export const EMPTY_BASIN = otherRational(ZERO);

export interface ToolResult {
  readonly levels: Levels;
  readonly hasChanged: boolean;
  /** The clause a valve's rule breaks (the water cannot obey it). */
  readonly bad: Clause | null;
}

export function applyTool(levels: Levels, tool: Tool): ToolResult {
  const set = (patch: Levels): ToolResult => ({ levels: { ...levels, ...patch }, hasChanged: true, bad: null });
  const same: ToolResult = { levels, hasChanged: false, bad: null };
  const whenRain = ({ basin, by }: WhenRainInput) => set({ [basin]: addSurd(levels[basin], parseSurd(by)) });
  const whenGate = ({ basin, at }: WhenGateInput) =>
    compareSurd(levels[basin], parseSurd(at)) > 0 ? set({ [basin]: parseSurd(at) }) : same;
  const whenPour = ({ from, to }: WhenPourInput) =>
    compareSurd(levels[from], EMPTY_BASIN) > 0
      ? set({ [to]: addSurd(levels[to], levels[from]), [from]: EMPTY_BASIN })
      : same;
  const whenValve = ({ rule, basin }: WhenValveInput) => {
    const clause = clauseOf(rule);
    return clause === "ok" ? set({ [basin]: valueOf(rule) }) : { ...same, bad: clause };
  };
  return match(tool)
    .with({ kind: "rain" }, whenRain)
    .with({ kind: "gate" }, whenGate)
    .with({ kind: "pour" }, whenPour)
    .with({ kind: "valve" }, whenValve)
    .exhaustive();
}

/** Heights when a level opens. */
export const startLevels = ({ basins }: Specification): Levels => {
  const createStartLevel = ({ id, start }: Basin): [string, Surd] => [id, parseSurd(start)];
  return fromPairs(map(basins, createStartLevel));
};

/** Heights after a step's own settings. */
export const withSet = (levels: Levels, set?: Record<string, Value>): Levels => ({
  ...levels,
  ...mapValues(set ?? {}, parseSurd),
});

/** Basins whose height differs from the target, with both heights. */
export const unmet = (levels: Levels, targets: Record<string, Value>) => {
  const compareWithTarget = ([id, target]: [string, string]) => ({ id, now: levels[id], want: parseSurd(target) });
  const isTargetMissed = ({ now, want }: IsTargetMissedInput) => !equalSurd(now, want);
  return filter(map(toPairs(targets), compareWithTarget), isTargetMissed);
};

export const targetsMet = (levels: Levels, targets: Record<string, Value>) => unmet(levels, targets).length === 0;

/** Basins that rose above their target with this move (they were not above before). */
export const spilled = (before: Levels, after: Levels, targets: Record<string, Value>) => {
  const hasSpilledOver = (id: string) =>
    compareSurd(after[id], parseSurd(targets[id])) > 0 && compareSurd(before[id], parseSurd(targets[id])) <= 0;
  return filter(Object.keys(targets), hasSpilledOver);
};

interface UnionOfInput {
  readonly days: Value[];
  readonly endless?: boolean;
  readonly limit?: Value;
}

/** The union of the season's wet marks: the limit of an endless approach, "all" for a rise without bound, else the highest day. */
export const unionOf = ({ limit, endless, days }: UnionOfInput): Surd | "all" => {
  if (limit) return parseSurd(limit);
  return endless ? "all" : (maxSurd(map(days, parseSurd)) ?? EMPTY_BASIN);
};

export const allEqual = (versus: Surd[]) => {
  const equalsFirstHeight = (surd: Surd) => equalSurd(surd, versus[0]);
  return every(versus, equalsFirstHeight);
};

interface BlemishOfInput {
  readonly mistakes: number;
  readonly spills: number;
  readonly wasted: number;
}

/** Blemishes: a mistake counts twice, a spill or a wasted lever once. */
export const blemishOf = ({ mistakes, spills, wasted }: BlemishOfInput) => 2 * mistakes + spills + wasted;

export const starsFor = (blemish: number): 1 | 2 | 3 =>
  match(blemish)
    .returnType<1 | 2 | 3>()
    .when(constant(blemish === 0), constant(3))
    .when(constant(blemish <= 3), constant(2))
    .otherwise(constant(1));
