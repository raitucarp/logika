import {
  filter,
  find,
  flatMap,
  groupBy,
  includes,
  indexOf,
  isEmpty,
  join,
  map,
  size,
  sortBy,
  uniq,
  uniqWith,
} from "lodash-es";
import { Dot, rowsIn, sameDot } from "./function-graph-dots";

interface HasManyRowsInput {
  yValues: string[];
}

interface HasManyColumnsInput {
  xValues: string[];
}

/** A column that breaks condition 1 (two dots or more), with its rows. */
export interface DoubleColumn {
  readonly x: string;
  readonly yValues: string[];
}

export interface FunctionalCheck {
  /** Columns with two dots or more: "if Rxy and Rxz then y = z" fails. */
  readonly doubles: DoubleColumn[];
  /** Columns with no dot: "for every x there is some y" fails. */
  readonly empties: string[];
  readonly isFunction: boolean;
}

const hasManyRows = ({ yValues }: HasManyRowsInput) => size(yValues) > 1;

/** The two conditions of the proposition, read column by column. */
export function checkFunctional(domain: string[], codomain: string[], dots: Dot[]): FunctionalCheck {
  const createDouble = (x: string) => ({ x, yValues: rowsIn(codomain, dots, x) });
  const doubles = filter(map(domain, createDouble), hasManyRows);
  const isEmptyColumn = (x: string) => isEmpty(rowsIn(codomain, dots, x));
  const empties = filter(domain, isEmptyColumn);
  return { doubles, empties, isFunction: isEmpty(doubles) && isEmpty(empties) };
}

/** How many dots each column holds, in the order of A. */
export const columnCounts = (domain: string[], dots: Dot[]) => {
  const byColumn = groupBy(uniqWith(dots, sameDot), "x");
  const countColumnDots = (x: string) => ({ x, dotCount: size(byColumn[x]) });
  return map(domain, countColumnDots);
};

/** f(x): the row of the single dot in column x (only meaningful when the cloth is functional). */
export const valueAt = (dots: Dot[], x: string) => find(dots, { x })?.y ?? null;

/** f↾C = {⟨x, y⟩ ∈ R_f : x ∈ C}. */
export const restrictTo = (dots: Dot[], chosenColumns: string[]) => {
  const isInChosenColumns = ({ x }: Dot) => includes(chosenColumns, x);
  return filter(dots, isInChosenColumns);
};

/** The dots the restriction leaves behind. */
export const droppedBy = (dots: Dot[], chosenColumns: string[]) => {
  const isDroppedDot = ({ x }: Dot) => !includes(chosenColumns, x);
  return filter(dots, isDroppedDot);
};

/** f[C] = {f(x) : x ∈ C}, in the order of B (each row once). */
export const imageOf = (codomain: string[], dots: Dot[], chosenColumns: string[]) => {
  const readIndex = (y: string) => indexOf(codomain, y);
  return sortBy(uniq(map(restrictTo(dots, chosenColumns), "y")), readIndex);
};

const hasManyColumns = ({ xValues }: HasManyColumnsInput) => size(xValues) > 1;

/** Rows hit by two chosen columns or more: f[C] records each of them once. */
export const mergedRows = (codomain: string[], dots: Dot[], chosenColumns: string[]) => {
  const createMergedRow = (y: string) => ({ y, xValues: map(filter(restrictTo(dots, chosenColumns), { y }), "x") });
  return filter(map(imageOf(codomain, dots, chosenColumns), createMergedRow), hasManyColumns);
};

/** Keep the members of `all` that are in `picked`, in the order of `all`. */
export const inOrder = (all: string[], picked: string[]) => {
  const isInPicked = (id: string) => includes(picked, id);
  return filter(all, isInPicked);
};

export const toggleMember = (list: string[], id: string) => {
  const isNotId = (member: string) => member !== id;
  return includes(list, id) ? filter(list, isNotId) : [...list, id];
};

/** KaTeX of a set of members; the empty list renders as ∅. */
export const membersTex = (ids: string[]) => (isEmpty(ids) ? "\\emptyset" : `\\{${join(ids, ", ")}\\}`);

const writeDotTex = ({ x, y }: Dot) => `\\langle ${x}, ${y} \\rangle`;

/** KaTeX of a set of dots ⟨x, y⟩; the empty list renders as ∅. */
export const dotsTex = (dots: Dot[]) => (isEmpty(dots) ? "\\emptyset" : `\\{${join(map(dots, writeDotTex), ", ")}\\}`);

/** Every cell of the cloth, column by column. */
export const allCells = (domain: string[], codomain: string[]): Dot[] => {
  const createAllCell = (x: string) => {
    const createCellAtRow = (y: string) => ({ x, y });
    return map(codomain, createCellAtRow);
  };
  return flatMap(domain, createAllCell);
};

/** Fills `{{key}}` slots of a template; unknown keys are left as their name. */
export const fillSlots = (template: string, slots: Record<string, string>) => {
  const fillSlot = (_: string, key: string) => slots[key] ?? key;
  return template.replace(/\{\{(\w+)\}\}/g, fillSlot);
};
