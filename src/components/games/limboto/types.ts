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
  | { readonly kind: "below"; readonly at: Val }
  | { readonly kind: "upto"; readonly at: Val }
  | { readonly kind: "none" }
  | { readonly kind: "all" }
  | { readonly kind: "hole"; readonly at: Val; readonly gap: Val }
  | { readonly kind: "band"; readonly lo: Val; readonly at: Val }
  | { readonly kind: "plus"; readonly at: Val; readonly extra: Val }
  | { readonly kind: "square"; readonly n: number; readonly neg?: boolean; readonly le?: boolean };

/** Levers of a fill step: rain (or pumping out, a negative `by`), a sluice gate with its sill at a mark, pouring one basin into another, a rule valve. */
export type Tool =
  | { readonly kind: "rain"; readonly basin: string; readonly by: Val }
  | { readonly kind: "gate"; readonly basin: string; readonly at: Val }
  | { readonly kind: "pour"; readonly from: string; readonly to: string }
  | { readonly kind: "valve"; readonly basin: string; readonly rule: MarkSetSpec; readonly sign: string };

interface StepBase {
  /** A line of the story read when the step opens. */
  readonly say?: string;
  /** Water heights set when the step opens. */
  readonly set?: Record<string, Val>;
}

/** Bring basins to target heights with the levers. `explore`: tries cost nothing; `claim`: a plaque for "no lever can". */
export interface FillStep extends StepBase {
  readonly kind: "fill";
  readonly targets: Record<string, Val>;
  readonly tools: Tool[];
  readonly par: number;
  readonly explore?: boolean;
  readonly claim?: string;
  readonly impossible?: boolean;
  readonly done: string;
}

/** Om Ilyas points at a wet mark; the player clicks a higher wet mark. */
export interface HigherStep extends StepBase {
  readonly kind: "higher";
  readonly basin: string;
  readonly ask: Val;
  readonly done: string;
}

/** A proposed set of marks, drawn on the post in chalk: a cut, or which clause it breaks? */
export interface JudgeStep extends StepBase {
  readonly kind: "judge";
  readonly basin: string;
  readonly show: MarkSetSpec;
  readonly text: string;
  readonly why: string;
  /** Where deeper zooms look (default: the middle of the base window). */
  readonly focus?: Val;
}

/** Which basin stands higher (more wet marks), and a mark wet in it but dry in the other. */
export interface CompareStep extends StepBase {
  readonly kind: "compare";
  readonly left: string;
  readonly right: string;
  readonly done: string;
}

/** The canal c holds a + b: split Om Ilyas's mark into a wet mark of a plus a wet mark of b. */
export interface SumStep extends StepBase {
  readonly kind: "sum";
  readonly a: string;
  readonly b: string;
  readonly c: string;
  readonly ask: Val;
  readonly claim: string;
  readonly done: string;
}

/**
 * A flood season: the days leave mud lines; tie the flood rope at the union
 * of every day's wet marks. `endless`: the water rises without bound;
 * `limit`: the drawn days go on forever, rising towards this height, and the
 * `rule` plaque ties the rope there.
 */
export interface RopeStep extends StepBase {
  readonly kind: "rope";
  readonly basin: string;
  readonly days: Val[];
  readonly endless?: boolean;
  readonly limit?: Val;
  readonly rule?: string;
  readonly claim: string;
  readonly done: string;
}

export type Step = FillStep | HigherStep | JudgeStep | CompareStep | SumStep | RopeStep;

export interface Basin {
  readonly id: string;
  /** Name in the toasts; `sign` (shorter, optional) is painted under the post and on the plaques. */
  readonly name: string;
  readonly sign?: string;
  readonly start: Val;
}

export interface Spec {
  readonly basins: Basin[];
  /** Mark spacing at each zoom, coarse to fine; zoom 0 shows nine marks from `base`. */
  readonly grid: Val[];
  readonly base: Val;
  /** Nenek Hadija's patience: every mistake costs one; the level is lost at zero. */
  readonly trust: number;
  readonly steps: Step[];
}
