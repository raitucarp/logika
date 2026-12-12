import { filter, find, flatMap, includes, initial, isEqual, map, range, reduce, some, sortBy } from "lodash-es";
import type { ClueForm, ClueSpec, FishKind, SchoolSpec, Spec } from "./types";

/** Pure rules of the bay: crossings, schools, sweep lines, ripple readings and stars. */

/** A crossing as indices into `spec.axes`, first coordinate first. */
export type Cell = number[];

export interface School {
  id: number;
  fish: FishKind;
  cell: Cell;
  /** Clue that describes it (absent when every crossing is full). */
  clue?: SchoolSpec;
}

export const FISH_CYCLE: FishKind[] = ["kerapu", "tongkol", "kakap", "bandeng", "cakalang", "tenggiri"];

/** Clue forms that name exactly one crossing: a different crossing means a misreading. */
const EXACT_FORMS: ClueForm[] = ["pair", "wk", "nested", "word"];

export const cellKey = (c: Cell) => c.join(",");
export const sameCell = (a: Cell | null, b: Cell | null) => !!a && !!b && isEqual(a, b);

/** Every crossing of the product A × B (× C), in reading order. */
export const allCells = (spec: Spec): Cell[] =>
  reduce(spec.axes, (acc: Cell[], axis) => flatMap(acc, (c) => map(range(axis.length), (i) => [...c, i])), [[]]);

export const productSize = (spec: Spec) => reduce(spec.axes, (n, axis) => n * axis.length, 1);

export const cellOf = (spec: Spec, at: string[]): Cell => map(at, (v, d) => spec.axes[d].indexOf(v));
export const valuesOf = (spec: Spec, c: Cell) => map(c, (i, d) => spec.axes[d][i]);

export const inBounds = (spec: Spec, c: Cell) =>
  c.length === spec.axes.length && c.every((i, d) => i >= 0 && i < spec.axes[d].length);

export const schoolsOf = (spec: Spec): School[] =>
  spec.fillAll
    ? map(allCells(spec), (cell, id) => ({ id, fish: FISH_CYCLE[id % FISH_CYCLE.length], cell }))
    : map(spec.schools ?? [], (s, id) => ({ id, fish: s.fish, cell: cellOf(spec, s.at), clue: s }));

export const hazardAt = (spec: Spec, c: Cell): ClueSpec | undefined =>
  find(spec.hazards ?? [], (h) => isEqual(cellOf(spec, h.at), c));

/** Crossings a sweep net catches: all that share every coordinate but the last (B_x, or {⟨x, y⟩} × C). */
export const lineOf = (spec: Spec, c: Cell): Cell[] => filter(allCells(spec), (o) => isEqual(initial(o), initial(c)));

/** Ripple reading of an empty cast: per coordinate, how many hidden schools share it. */
export const readout = (c: Cell, remaining: School[]) =>
  map(c, (v, d) => filter(remaining, (s) => s.cell[d] === v).length);

/** Same coordinates in another order (⟨3, 1⟩ vs ⟨1, 3⟩). */
export const isReordering = (spec: Spec, a: Cell, b: Cell) =>
  !isEqual(a, b) && isEqual(sortBy(valuesOf(spec, a)), sortBy(valuesOf(spec, b)));

/** A school with an exact clue that the cast crossing reorders: the player swapped coordinates. */
export const swappedSchool = (spec: Spec, c: Cell, remaining: School[]) =>
  find(remaining, (s) => !!s.clue && includes(EXACT_FORMS, s.clue.clue) && isReordering(spec, c, s.cell));

export const schoolAt = (remaining: School[], c: Cell) => find(remaining, (s) => isEqual(s.cell, c));
export const anyAt = (remaining: School[], cells: Cell[]) => some(cells, (c) => !!schoolAt(remaining, c));

/** Typed coordinates → crossing: each value must belong to its own set. */
export const typedCell = (spec: Spec, typed: string[]): Cell => map(typed, (v, d) => spec.axes[d].indexOf(v));

export interface Tally {
  used: number;
  tears: number;
  holdExact: boolean;
}

export const starsFor = (t: Tally, par: [number, number]): 1 | 2 | 3 =>
  t.used <= par[0] && t.tears === 0 && t.holdExact ? 3 : t.used <= par[1] ? 2 : 1;
