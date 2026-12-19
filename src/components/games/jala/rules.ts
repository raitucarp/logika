import { filter, find, flatMap, includes, initial, isEqual, map, range, reduce, some, sortBy } from "lodash-es";
import { match } from "ts-pattern";
import type { ClueForm, ClueSpec, FishKind, SchoolSpec, Spec } from "./types";

/** Pure rules of the bay: crossings, schools, sweep lines, ripple readings and stars. */

/** A crossing as indices into `spec.axes`, first coordinate first. */
export type Cell = number[];

export interface School {
  readonly id: number;
  readonly fish: FishKind;
  readonly cell: Cell;
  /** Clue that describes it (absent when every crossing is full). */
  readonly clue?: SchoolSpec;
}

export const FISH_CYCLE: FishKind[] = ["kerapu", "tongkol", "kakap", "bandeng", "cakalang", "tenggiri"];

/** Clue forms that name exactly one crossing: a different crossing means a misreading. */
const EXACT_FORMS: ClueForm[] = ["pair", "wk", "nested", "word"];

export const cellKey = (cell: Cell) => cell.join(",");
export const sameCell = (a: Cell | null, b: Cell | null) => !!a && !!b && isEqual(a, b);

/** Every crossing of the product A × B (× C), in reading order. */
export const allCells = ({ axes }: Spec): Cell[] =>
  reduce(axes, (acc: Cell[], axis) => flatMap(acc, (c) => map(range(axis.length), (index) => [...c, index])), [[]]);

export const productSize = ({ axes }: Spec) => reduce(axes, (n, axis) => n * axis.length, 1);

export const cellOf = ({ axes }: Spec, at: string[]): Cell => map(at, (v, d) => axes[d].indexOf(v));
export const valuesOf = ({ axes }: Spec, cell: Cell) => map(cell, (index, d) => axes[d][index]);

export const inBounds = ({ axes }: Spec, cell: Cell) =>
  cell.length === axes.length && cell.every((index, d) => index >= 0 && index < axes[d].length);

export const schoolsOf = (spec: Spec): School[] =>
  spec.fillAll
    ? map(allCells(spec), (cell, id) => ({ id, fish: FISH_CYCLE[id % FISH_CYCLE.length], cell }))
    : map(spec.schools ?? [], (school, id) => ({ id, fish: school.fish, cell: cellOf(spec, school.at), clue: school }));

export const hazardAt = (spec: Spec, cell: Cell): ClueSpec | undefined =>
  find(spec.hazards ?? [], ({ at }) => isEqual(cellOf(spec, at), cell));

/** Crossings a sweep net catches: all that share every coordinate but the last (B_x, or {⟨x, y⟩} × C). */
export const lineOf = (spec: Spec, cell: Cell): Cell[] => filter(allCells(spec), (allCell) => isEqual(initial(allCell), initial(cell)));

/** Ripple reading of an empty cast: per coordinate, how many hidden schools share it. */
export const readout = (cell: Cell, remaining: School[]) =>
  map(cell, (v, d) => filter(remaining, ({ cell }) => cell[d] === v).length);

/** Same coordinates in another order (⟨3, 1⟩ vs ⟨1, 3⟩). */
export const isReordering = (spec: Spec, cell: Cell, b: Cell) =>
  !isEqual(cell, b) && isEqual(sortBy(valuesOf(spec, cell)), sortBy(valuesOf(spec, b)));

/** A school with an exact clue that the cast crossing reorders: the player swapped coordinates. */
export const swappedSchool = (spec: Spec, cell: Cell, remaining: School[]) =>
  find(remaining, (school) => !!school.clue && includes(EXACT_FORMS, school.clue.clue) && isReordering(spec, cell, school.cell));

export const schoolAt = (remaining: School[], cell: Cell) => find(remaining, (school) => isEqual(school.cell, cell));
export const anyAt = (remaining: School[], cells: Cell[]) => some(cells, (cell) => !!schoolAt(remaining, cell));

/** Typed coordinates → crossing: each value must belong to its own set. */
export const typedCell = ({ axes }: Spec, typed: string[]): Cell => map(typed, (v, d) => axes[d].indexOf(v));

export interface Tally {
  readonly used: number;
  readonly tears: number;
  readonly isHoldExact: boolean;
}

export const starsFor = ({ used, tears, isHoldExact }: Tally, par: [number, number]): 1 | 2 | 3 =>
  match(used)
    .returnType<1 | 2 | 3>()
    .when(() => used <= par[0] && tears === 0 && isHoldExact, () => 3)
    .when(() => used <= par[1], () => 2)
    .otherwise(() => 1);
