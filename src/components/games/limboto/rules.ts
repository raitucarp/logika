import { every, filter, fromPairs, map, mapValues, toPairs } from "lodash-es";
import { match } from "ts-pattern";
import { clauseOf, valueOf } from "./marks";
import { ZERO } from "./q";
import { addSurd, cmpSurd, eqSurd, maxSurd, parseSurd, rat, type Surd } from "./surd";
import type { Clause, Spec, Tool, Val } from "./types";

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

export const EMPTY_BASIN = rat(ZERO);

export interface ToolResult {
  levels: Levels;
  changed: boolean;
  /** The clause a valve's rule breaks (the water cannot obey it). */
  bad: Clause | null;
}

export function applyTool(levels: Levels, tool: Tool): ToolResult {
  const set = (patch: Levels): ToolResult => ({ levels: { ...levels, ...patch }, changed: true, bad: null });
  const same: ToolResult = { levels, changed: false, bad: null };
  return match(tool)
    .with({ kind: "rain" }, (t) => set({ [t.basin]: addSurd(levels[t.basin], parseSurd(t.by)) }))
    .with({ kind: "gate" }, (t) => (cmpSurd(levels[t.basin], parseSurd(t.at)) > 0 ? set({ [t.basin]: parseSurd(t.at) }) : same))
    .with({ kind: "pour" }, (t) =>
      cmpSurd(levels[t.from], EMPTY_BASIN) > 0 ? set({ [t.to]: addSurd(levels[t.to], levels[t.from]), [t.from]: EMPTY_BASIN }) : same
    )
    .with({ kind: "valve" }, (t) => {
      const clause = clauseOf(t.rule);
      return clause === "ok" ? set({ [t.basin]: valueOf(t.rule) }) : { ...same, bad: clause };
    })
    .exhaustive();
}

/** Heights when a level opens. */
export const startLevels = (spec: Spec): Levels => fromPairs(map(spec.basins, (b) => [b.id, parseSurd(b.start)]));

/** Heights after a step's own settings. */
export const withSet = (levels: Levels, set?: Record<string, Val>): Levels => ({ ...levels, ...mapValues(set ?? {}, parseSurd) });

/** Basins whose height differs from the target, with both heights. */
export const unmet = (levels: Levels, targets: Record<string, Val>) =>
  filter(
    map(toPairs(targets), ([id, t]) => ({ id, now: levels[id], want: parseSurd(t) })),
    (x) => !eqSurd(x.now, x.want)
  );

export const targetsMet = (levels: Levels, targets: Record<string, Val>) => unmet(levels, targets).length === 0;

/** Basins that rose above their target with this move (they were not above before). */
export const spilled = (before: Levels, after: Levels, targets: Record<string, Val>) =>
  filter(Object.keys(targets), (id) => cmpSurd(after[id], parseSurd(targets[id])) > 0 && cmpSurd(before[id], parseSurd(targets[id])) <= 0);

/** The union of the season's wet marks: the limit of an endless approach, "all" for a rise without bound, else the highest day. */
export const unionOf = (s: { days: Val[]; endless?: boolean; limit?: Val }): Surd | "all" =>
  s.limit ? parseSurd(s.limit) : s.endless ? "all" : maxSurd(map(s.days, parseSurd)) ?? EMPTY_BASIN;

export const allEqual = (vs: Surd[]) => every(vs, (v) => eqSurd(v, vs[0]));

/** Blemishes: a mistake counts twice, a spill or a wasted lever once. */
export const blemishOf = (s: { mistakes: number; spills: number; wasted: number }) => 2 * s.mistakes + s.spills + s.wasted;

export const starsFor = (blemish: number): 1 | 2 | 3 => (blemish === 0 ? 3 : blemish <= 3 ? 2 : 1);
