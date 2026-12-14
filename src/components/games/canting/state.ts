import { findLast } from "lodash-es";
import type { Dots } from "./rules";
import type { ClothSpec, Spec, StepSpec } from "./types";

/** Mutable session state (kept when the workshop is rebuilt for a new step or a turned screen) and what the pointer reaches. */

export type TargetKind = "cell" | "col" | "row" | "chip" | "clue" | "button";

export interface Target {
  kind: TargetKind;
  col?: string;
  row?: string;
  index?: number;
  id?: string;
}

export const sameTarget = (a: Target | null, b: Target | null) =>
  !!a && !!b && a.kind === b.kind && a.col === b.col && a.row === b.row && a.index === b.index && a.id === b.id;

export interface SessionState {
  step: number;
  wax: number;
  lifts: number;
  liftsUsed: number;
  mistakes: number;
  /** Dots on the cloth now; `fixed` holds the pattern dots ("x|y") that cannot be lifted. */
  dots: Dots;
  fixed: string[];
  /** Columns cut away (restriction), rows marked (image), faulty columns found (inspection). */
  cut: string[];
  marked: string[];
  found: string[];
  /** The painted cloth went through the dye bath. */
  dyed: boolean;
  /** Keyboard cursor on the cloth (column and row index). */
  cursor: { c: number; r: number };
  hover: Target | null;
  busy: boolean;
  done: boolean;
}

export const createState = (spec: Spec): SessionState => ({
  step: 0,
  wax: spec.wax,
  lifts: spec.lifts,
  liftsUsed: 0,
  mistakes: 0,
  dots: {},
  fixed: [],
  cut: [],
  marked: [],
  found: [],
  dyed: false,
  cursor: { c: 0, r: 0 },
  hover: null,
  busy: false,
  done: false,
});

export const keyOf = (col: string, row: string) => `${col}|${row}`;

/** The cloth on the main gawangan during a step: the latest one hung at or before it. */
export function clothOf(spec: Spec, step: number): ClothSpec {
  const steps = spec.steps.slice(0, step + 1);
  const hung = findLast(steps, (s): s is Extract<StepSpec, { cloth: ClothSpec }> => "cloth" in s);
  return hung?.cloth ?? { cols: [], rows: [] };
}

/** Columns still on the cloth (not cut away). */
export const colsLeft = (cloth: ClothSpec, state: SessionState) => cloth.cols.filter((c) => !state.cut.includes(c));
