/**
 * Data shapes for "Tiang Muka Air Limboto". Every word the player reads comes
 * from `src/data/games/potongan-dedekind.json`; code only references keys.
 * Heights ("Val") are strings such as "3/2", "−1/2", "√2", "√2+1/2".
 */

export type { Labels } from "./labels";

export type Val = string;

/** What a set of marks is, judged by the clauses of a cut. */
export type Clause = "ok" | "empty" | "whole" | "gap" | "top";

/**
 * A set of marks: "below" every mark under a height (a cut); "upto" every
 * mark up to and including a mark; "none"; "all"; "hole" a cut with one dry
 * mark punched out; "band" the marks strictly between lo and a height; "plus"
 * a cut with one higher mark added; "square"
 * the marks with q² < n (or ≤ with `le`), plus every negative mark with `neg`.
 */
export type MarkSetSpec =
  | { kind: "below"; at: Val }
  | { kind: "upto"; at: Val }
  | { kind: "none" }
  | { kind: "all" }
  | { kind: "hole"; at: Val; gap: Val }
  | { kind: "band"; lo: Val; at: Val }
  | { kind: "plus"; at: Val; extra: Val }
  | { kind: "square"; n: number; neg?: boolean; le?: boolean };

/** Levers of a fill step: rain (or pumping out, a negative `by`), a sluice gate with its sill at a mark, pouring one basin into another, a rule valve. */
export type Tool =
  | { kind: "rain"; basin: string; by: Val }
  | { kind: "gate"; basin: string; at: Val }
  | { kind: "pour"; from: string; to: string }
  | { kind: "valve"; basin: string; rule: MarkSetSpec; sign: string };

interface StepBase {
  /** A line of the story read when the step opens. */
  say?: string;
  /** Water heights set when the step opens. */
  set?: Record<string, Val>;
}

/** Bring basins to target heights with the levers. `explore`: tries cost nothing; `claim`: a plaque for "no lever can". */
export interface FillStep extends StepBase {
  kind: "fill";
  targets: Record<string, Val>;
  tools: Tool[];
  par: number;
  explore?: boolean;
  claim?: string;
  impossible?: boolean;
  done: string;
}

/** Om Ilyas points at a wet mark; the player clicks a higher wet mark. */
export interface HigherStep extends StepBase {
  kind: "higher";
  basin: string;
  ask: Val;
  done: string;
}

/** A proposed set of marks, drawn on the post in chalk: a cut, or which clause it breaks? */
export interface JudgeStep extends StepBase {
  kind: "judge";
  basin: string;
  show: MarkSetSpec;
  text: string;
  why: string;
  /** Where deeper zooms look (default: the middle of the base window). */
  focus?: Val;
}

/** Which basin stands higher (more wet marks), and a mark wet in it but dry in the other. */
export interface CompareStep extends StepBase {
  kind: "compare";
  left: string;
  right: string;
  done: string;
}

/** The canal c holds a + b: split Om Ilyas's mark into a wet mark of a plus a wet mark of b. */
export interface SumStep extends StepBase {
  kind: "sum";
  a: string;
  b: string;
  c: string;
  ask: Val;
  claim: string;
  done: string;
}

/**
 * A flood season: the days leave mud lines; tie the flood rope at the union
 * of every day's wet marks. `endless`: the water rises without bound;
 * `limit`: the drawn days go on forever, rising towards this height, and the
 * `rule` plaque ties the rope there.
 */
export interface RopeStep extends StepBase {
  kind: "rope";
  basin: string;
  days: Val[];
  endless?: boolean;
  limit?: Val;
  rule?: string;
  claim: string;
  done: string;
}

export type Step = FillStep | HigherStep | JudgeStep | CompareStep | SumStep | RopeStep;

export interface Basin {
  id: string;
  /** Name in the toasts; `sign` (shorter, optional) is painted under the post and on the plaques. */
  name: string;
  sign?: string;
  start: Val;
}

export interface Spec {
  basins: Basin[];
  /** Mark spacing at each zoom, coarse to fine; zoom 0 shows nine marks from `base`. */
  grid: Val[];
  base: Val;
  /** Nenek Hadija's patience: every mistake costs one; the level is lost at zero. */
  trust: number;
  steps: Step[];
}
