/**
 * Data shapes for "Tiang Muka Air Limboto". Every word the player reads comes
 * from `src/data/games/potongan-dedekind.json`; code only references keys.
 * Heights ("Val") are strings such as "3/2", "−1/2", "√2", "√2+1/2".
 */

export type { Labels } from "./labels";

export type Value = string;

/** What a set of marks is, judged by the clauses of a cut. */
export type Clause = "ok" | "empty" | "whole" | "gap" | "top";

/**
 * A set of marks: "below" every mark under a height (a cut); "upto" every
 * mark up to and including a mark; "none"; "all"; "hole" a cut with one dry
 * mark punched out; "band" the marks strictly between lo and a height; "plus"
 * a cut with one higher mark added; "square"
 * the marks with q² < n (or ≤ with `le`), plus every negative mark with `neg`.
 */
export type MarkSetSpecification =
  | { readonly kind: "below"; readonly at: Value }
  | { readonly kind: "upto"; readonly at: Value }
  | { readonly kind: "none" }
  | { readonly kind: "all" }
  | { readonly kind: "hole"; readonly at: Value; readonly gap: Value }
  | { readonly kind: "band"; readonly low: Value; readonly at: Value }
  | { readonly kind: "plus"; readonly at: Value; readonly extra: Value }
  | {
      readonly kind: "square";
      readonly squareBound: number;
      readonly hasNegatives?: boolean;
      readonly isInclusive?: boolean;
    };

/** Levers of a fill step: rain (or pumping out, a negative `by`), a sluice gate with its sill at a mark, pouring one basin into another, a rule valve. */
export type Tool =
  | { readonly kind: "rain"; readonly basin: string; readonly by: Value }
  | { readonly kind: "gate"; readonly basin: string; readonly at: Value }
  | { readonly kind: "pour"; readonly from: string; readonly to: string }
  | { readonly kind: "valve"; readonly basin: string; readonly rule: MarkSetSpecification; readonly sign: string };

interface StepBase {
  /** A line of the story read when the step opens. */
  readonly say?: string;
  /** Water heights set when the step opens. */
  readonly set?: Record<string, Value>;
}

/** Bring basins to target heights with the levers. `explore`: tries cost nothing; `claim`: a plaque for "no lever can". */
export interface FillStep extends StepBase {
  readonly kind: "fill";
  readonly targets: Record<string, Value>;
  readonly tools: Tool[];
  readonly targetMoves: number;
  readonly explore?: boolean;
  readonly claim?: string;
  readonly impossible?: boolean;
  readonly done: string;
}

/** Om Ilyas points at a wet mark; the player clicks a higher wet mark. */
export interface HigherStep extends StepBase {
  readonly kind: "higher";
  readonly basin: string;
  readonly ask: Value;
  readonly done: string;
}

/** A proposed set of marks, drawn on the post in chalk: a cut, or which clause it breaks? */
export interface JudgeStep extends StepBase {
  readonly kind: "judge";
  readonly basin: string;
  readonly show: MarkSetSpecification;
  readonly text: string;
  readonly why: string;
  /** Where deeper zooms look (default: the middle of the base window). */
  readonly focus?: Value;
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
  readonly firstBasin: string;
  readonly secondBasin: string;
  readonly canal: string;
  readonly ask: Value;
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
  readonly days: Value[];
  readonly endless?: boolean;
  readonly limit?: Value;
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
  readonly start: Value;
}

export interface Specification {
  readonly basins: Basin[];
  /** Mark spacing at each zoom, coarse to fine; zoom 0 shows nine marks from `base`. */
  readonly grid: Value[];
  readonly base: Value;
  /** Nenek Hadija's patience: every mistake costs one; the level is lost at zero. */
  readonly trust: number;
  readonly steps: Step[];
}
