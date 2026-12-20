import {
  constant,
  filter,
  find,
  flatMap,
  includes,
  initial,
  isEqual,
  map,
  range,
  reduce,
  some,
  sortBy,
} from "lodash-es";
import { match } from "ts-pattern";
import type { ClueForm, ClueSpecification, FishKind, SchoolSpecification, Specification } from "./types";

/** Pure rules of the bay: crossings, schools, sweep lines, ripple readings and stars. */

/** A crossing as indices into `spec.axes`, first coordinate first. */
export type Cell = number[];

export interface School {
  readonly id: number;
  readonly fish: FishKind;
  readonly cell: Cell;
  /** Clue that describes it (absent when every crossing is full). */
  readonly clue?: SchoolSpecification;
}

export const FISH_CYCLE: FishKind[] = ["kerapu", "tongkol", "kakap", "bandeng", "cakalang", "tenggiri"];

/** Clue forms that name exactly one crossing: a different crossing means a misreading. */
const EXACT_FORMS: ClueForm[] = ["pair", "wk", "nested", "word"];

export const cellKey = (cell: Cell) => cell.join(",");
export const sameCell = (first: Cell | null, second: Cell | null) => !!first && !!second && isEqual(first, second);

const crossWithAxis = (accumulator: Cell[], axis: string[]) => {
  const extendCell = (cell: Cell) => {
    const appendCoordinate = (index: number) => [...cell, index];
    return map(range(axis.length), appendCoordinate);
  };
  return flatMap(accumulator, extendCell);
};

/** Every crossing of the product A × B (× C), in reading order. */
export const allCells = ({ axes }: Specification): Cell[] => reduce(axes, crossWithAxis, [[]]);

const multiplyAxisLength = (total: number, axis: string[]) => total * axis.length;

export const productSize = ({ axes }: Specification) => reduce(axes, multiplyAxisLength, 1);

export const cellOf = ({ axes }: Specification, at: string[]): Cell => {
  const readIndex = (element: string, index: number) => axes[index].indexOf(element);
  return map(at, readIndex);
};
export const valuesOf = ({ axes }: Specification, cell: Cell) => {
  const createValue = (index: number, otherIndex: number) => axes[otherIndex][index];
  return map(cell, createValue);
};

export const inBounds = ({ axes }: Specification, cell: Cell) => {
  const isIndexAboveZeroAndIndexBelowLength = (index: number, otherIndex: number) =>
    index >= 0 && index < axes[otherIndex].length;
  return cell.length === axes.length && cell.every(isIndexAboveZeroAndIndexBelowLength);
};

const createSchoolAtCell = (cell: Cell, id: number) => ({ id, fish: FISH_CYCLE[id % FISH_CYCLE.length], cell });

export const schoolsOf = (specification: Specification): School[] => {
  const createClueSchool = (school: SchoolSpecification, id: number) => ({
    id,
    fish: school.fish,
    cell: cellOf(specification, school.at),
    clue: school,
  });
  return specification.fillAll
    ? map(allCells(specification), createSchoolAtCell)
    : map(specification.schools ?? [], createClueSchool);
};

export const hazardAt = (specification: Specification, cell: Cell): ClueSpecification | undefined => {
  const isHazardAtCell = ({ at }: ClueSpecification) => isEqual(cellOf(specification, at), cell);
  return find(specification.hazards ?? [], isHazardAtCell);
};

/** Crossings a sweep net catches: all that share every coordinate but the last (B_x, or {⟨x, y⟩} × C). */
export const lineOf = (specification: Specification, cell: Cell): Cell[] => {
  const isEqualInitial = (allCell: Cell) => isEqual(initial(allCell), initial(cell));
  return filter(allCells(specification), isEqualInitial);
};

/** Ripple reading of an empty cast: per coordinate, how many hidden schools share it. */
export const readout = (cell: Cell, remaining: School[]) => {
  const readCoordinateLength = (coordinate: number, index: number) => {
    const sharesCoordinate = ({ cell }: School) => cell[index] === coordinate;
    return filter(remaining, sharesCoordinate).length;
  };
  return map(cell, readCoordinateLength);
};

/** Same coordinates in another order (⟨3, 1⟩ vs ⟨1, 3⟩). */
export const isReordering = (specification: Specification, cell: Cell, otherCell: Cell) =>
  !isEqual(cell, otherCell) &&
  isEqual(sortBy(valuesOf(specification, cell)), sortBy(valuesOf(specification, otherCell)));

/** A school with an exact clue that the cast crossing reorders: the player swapped coordinates. */
export const swappedSchool = (specification: Specification, cell: Cell, remaining: School[]) => {
  const isSwappedSchool = (school: School) =>
    !!school.clue && includes(EXACT_FORMS, school.clue.clue) && isReordering(specification, cell, school.cell);
  return find(remaining, isSwappedSchool);
};

export const schoolAt = (remaining: School[], cell: Cell) => {
  const isEqualCell = (school: School) => isEqual(school.cell, cell);
  return find(remaining, isEqualCell);
};
export const anyAt = (remaining: School[], cells: Cell[]) => {
  const hasSchool = (cell: Cell) => !!schoolAt(remaining, cell);
  return some(cells, hasSchool);
};

/** Typed coordinates → crossing: each value must belong to its own set. */
export const typedCell = ({ axes }: Specification, typed: string[]): Cell => {
  const readIndex = (element: string, index: number) => axes[index].indexOf(element);
  return map(typed, readIndex);
};

export interface Tally {
  readonly used: number;
  readonly tears: number;
  readonly isHoldExact: boolean;
}

export const starsFor = ({ used, tears, isHoldExact }: Tally, parent: [number, number]): 1 | 2 | 3 => {
  const isWithinPar = () => used <= parent[0] && tears === 0 && isHoldExact;
  const isWithinSlack = () => used <= parent[1];
  return match(used)
    .returnType<1 | 2 | 3>()
    .when(isWithinPar, constant(3))
    .when(isWithinSlack, constant(2))
    .otherwise(constant(1));
};
