import { filter, indexOf, map, some, sortBy, uniq, uniqWith } from "lodash-es";
import type { FunctionGraphDot } from "@/data/schema/function-graphs-lab";

/** Inside the labs a wax dot is the pair ⟨x, y⟩: column x of the daerah asal, row y of the daerah kawan. */
export interface Dot {
  readonly x: string;
  readonly y: string;
}

export const toDots = (list: FunctionGraphDot[]): Dot[] => {
  const createToDot = ({ from, to }: FunctionGraphDot) => ({ x: from, y: to });
  return map(list, createToDot);
};

export const dotKey = ({ x, y }: Dot) => `${x}>${y}`;

export const sameDot = ({ x, y }: Dot, dot: Dot) => x === dot.x && y === dot.y;

export const hasDot = (dots: Dot[], x: string, y: string) => {
  const isDotAtCell = (dot: Dot) => dot.x === x && dot.y === y;
  return some(dots, isDotAtCell);
};

/** Toggle the wax dot at ⟨x, y⟩ in or out. */
export const toggleDot = (dots: Dot[], x: string, y: string): Dot[] => {
  const isOtherDot = (dot: Dot) => !(dot.x === x && dot.y === y);
  return hasDot(dots, x, y) ? filter(dots, isOtherDot) : [...dots, { x, y }];
};

/** Dots in reading order: by column of A, then by row of B; duplicates dropped. */
export const sortDots = (domain: string[], codomain: string[], dots: Dot[]): Dot[] => {
  const measureDotOrder = ({ x, y }: Dot) => indexOf(domain, x) * (codomain.length + 1) + indexOf(codomain, y);
  return sortBy(uniqWith(dots, sameDot), measureDotOrder);
};

/** The rows that carry a dot in column x, in the order of B. */
export const rowsIn = (codomain: string[], dots: Dot[], x: string) => {
  const readIndex = (y: string) => indexOf(codomain, y);
  return sortBy(uniq(map(filter(dots, { x }), "y")), readIndex);
};
