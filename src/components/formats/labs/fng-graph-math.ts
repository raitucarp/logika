import { filter, find, flatMap, groupBy, includes, indexOf, isEmpty, join, map, size, some, sortBy, uniq, uniqWith } from "lodash-es";
import type { FngDot } from "@/data/schema/function-graphs-lab";

/** Inside the labs a wax dot is the pair ⟨x, y⟩: column x of the daerah asal, row y of the daerah kawan. */
export interface Dot {
  readonly x: string;
  readonly y: string;
}

export const toDots = (list: FngDot[]): Dot[] => map(list, ({ from, to }) => ({ x: from, y: to }));

export const dotKey = ({ x, y }: Dot) => `${x}>${y}`;

export const sameDot = ({ x, y }: Dot, q: Dot) => x === q.x && y === q.y;

export const hasDot = (dots: Dot[], x: string, y: string) => some(dots, (d) => d.x === x && d.y === y);

/** Toggle the wax dot at ⟨x, y⟩ in or out. */
export const toggleDot = (dots: Dot[], x: string, y: string): Dot[] =>
  hasDot(dots, x, y) ? filter(dots, (d) => !(d.x === x && d.y === y)) : [...dots, { x, y }];

/** Dots in reading order: by column of A, then by row of B; duplicates dropped. */
export const sortDots = (domain: string[], codomain: string[], dots: Dot[]): Dot[] =>
  sortBy(uniqWith(dots, sameDot), ({ x, y }) => indexOf(domain, x) * (codomain.length + 1) + indexOf(codomain, y));

/** The rows that carry a dot in column x, in the order of B. */
export const rowsIn = (codomain: string[], dots: Dot[], x: string) =>
  sortBy(uniq(map(filter(dots, { x }), "y")), (y) => indexOf(codomain, y));

/** A column that breaks condition 1 (two dots or more), with its rows. */
export interface DoubleColumn {
  readonly x: string;
  readonly ys: string[];
}

export interface FunctionalCheck {
  /** Columns with two dots or more: "if Rxy and Rxz then y = z" fails. */
  readonly doubles: DoubleColumn[];
  /** Columns with no dot: "for every x there is some y" fails. */
  readonly empties: string[];
  readonly isFunction: boolean;
}

/** The two conditions of the proposition, read column by column. */
export function checkFunctional(domain: string[], codomain: string[], dots: Dot[]): FunctionalCheck {
  const doubles = filter(
    map(domain, (x) => ({ x, ys: rowsIn(codomain, dots, x) })),
    ({ ys }) => size(ys) > 1
  );
  const empties = filter(domain, (x) => isEmpty(rowsIn(codomain, dots, x)));
  return { doubles, empties, isFunction: isEmpty(doubles) && isEmpty(empties) };
}

/** How many dots each column holds, in the order of A. */
export const columnCounts = (domain: string[], dots: Dot[]) => {
  const byColumn = groupBy(uniqWith(dots, sameDot), "x");
  return map(domain, (x) => ({ x, n: size(byColumn[x]) }));
};

/** f(x): the row of the single dot in column x (only meaningful when the cloth is functional). */
export const valueAt = (dots: Dot[], x: string) => find(dots, { x })?.y ?? null;

/** f↾C = {⟨x, y⟩ ∈ R_f : x ∈ C}. */
export const restrictTo = (dots: Dot[], c: string[]) => filter(dots, ({ x }) => includes(c, x));

/** The dots the restriction leaves behind. */
export const droppedBy = (dots: Dot[], c: string[]) => filter(dots, ({ x }) => !includes(c, x));

/** f[C] = {f(x) : x ∈ C}, in the order of B (each row once). */
export const imageOf = (codomain: string[], dots: Dot[], c: string[]) =>
  sortBy(uniq(map(restrictTo(dots, c), "y")), (y) => indexOf(codomain, y));

/** Rows hit by two chosen columns or more: f[C] records each of them once. */
export const mergedRows = (codomain: string[], dots: Dot[], c: string[]) =>
  filter(
    map(imageOf(codomain, dots, c), (y) => ({ y, xs: map(filter(restrictTo(dots, c), { y }), "x") })),
    ({ xs }) => size(xs) > 1
  );

/** Keep the members of `all` that are in `picked`, in the order of `all`. */
export const inOrder = (all: string[], picked: string[]) => filter(all, (id) => includes(picked, id));

export const toggleMember = (list: string[], id: string) => (includes(list, id) ? filter(list, (m) => m !== id) : [...list, id]);

/** KaTeX of a set of members; the empty list renders as ∅. */
export const membersTex = (ids: string[]) => (isEmpty(ids) ? "\\emptyset" : `\\{${join(ids, ", ")}\\}`);

/** KaTeX of a set of dots ⟨x, y⟩; the empty list renders as ∅. */
export const dotsTex = (dots: Dot[]) =>
  isEmpty(dots) ? "\\emptyset" : `\\{${join(map(dots, ({ x, y }) => `\\langle ${x}, ${y} \\rangle`), ", ")}\\}`;

/** Every cell of the cloth, column by column. */
export const allCells = (domain: string[], codomain: string[]): Dot[] => flatMap(domain, (x) => map(codomain, (y) => ({ x, y })));

/** Fills `{{key}}` slots of a template; unknown keys are left as their name. */
export const fillSlots = (template: string, slots: Record<string, string>) =>
  template.replace(/\{\{(\w+)\}\}/g, (_, key: string) => slots[key] ?? key);
