import { findLast } from "lodash-es";
import type { Dots } from "./dots";
import type { ClothSpecification, Specification, StepSpecification } from "./types";

/** Mutable session state (kept when the workshop is rebuilt for a new step or a turned screen) and what the pointer reaches. */

export type TargetKind = "cell" | "col" | "row" | "chip" | "clue" | "button";

export interface Target {
  readonly kind: TargetKind;
  readonly column?: string;
  readonly row?: string;
  readonly index?: number;
  readonly id?: string;
}

export const sameTarget = (target: Target | null, otherTarget: Target | null) =>
  !!target &&
  !!otherTarget &&
  target.kind === otherTarget.kind &&
  target.column === otherTarget.column &&
  target.row === otherTarget.row &&
  target.index === otherTarget.index &&
  target.id === otherTarget.id;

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
  isDyed: boolean;
  /** Keyboard cursor on the cloth (column and row index). */
  cursor: { readonly column: number; readonly row: number };
  hover: Target | null;
  isBusy: boolean;
  isDone: boolean;
}

export const createState = ({ wax, lifts }: Specification): SessionState => ({
  step: 0,
  wax,
  lifts,
  liftsUsed: 0,
  mistakes: 0,
  dots: {},
  fixed: [],
  cut: [],
  marked: [],
  found: [],
  isDyed: false,
  cursor: { column: 0, row: 0 },
  hover: null,
  isBusy: false,
  isDone: false,
});

export const keyOf = (column: string, row: string) => `${column}|${row}`;

/** The cloth on the main gawangan during a step: the latest one hung at or before it. */
export function clothOf(specification: Specification, step: number): ClothSpecification {
  const steps = specification.steps.slice(0, step + 1);
  const hasCloth = (step: StepSpecification): step is Extract<StepSpecification, { cloth: ClothSpecification }> =>
    "cloth" in step;
  const hung = findLast(steps, hasCloth);
  return hung?.cloth ?? { columns: [], rows: [] };
}

/** Columns still on the cloth (not cut away). */
export const columnsLeft = ({ columns }: ClothSpecification, state: SessionState) => {
  const isUncutColumn = (column: string) => !state.cut.includes(column);
  return columns.filter(isUncutColumn);
};
