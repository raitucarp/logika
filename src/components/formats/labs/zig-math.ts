import { get, map, range, sumBy } from "lodash-es";
import { match } from "ts-pattern";
import type { ZigOrderId } from "@/data/schema/zigzag-lab";

/** A salt pan of the endless field: row n, column m, i.e. the pair ⟨n, m⟩. */
export interface Pan {
  readonly row: number;
  readonly column: number;
}

/** A pan as the slots n and m of the lab's lines. */
export const panSlots = ({ row, column }: Pan) => ({ n: row, m: column });

/** Fills `{{key}}` slots of a JSON template. */
export const fillSlots = (template: string, slots: Record<string, string | number>) => {
  const fillSlot = (whole: string, key: string) => String(get(slots, key, whole));
  return template.replace(/\{\{(\w+)\}\}/g, fillSlot);
};

/** The triangular number T(d) = 0 + 1 + … + d: how many pans lie on the diagonals before diagonal d. */
export const triangle = (diagonal: number) => (diagonal * (diagonal + 1)) / 2;

/** Cantor's zig-zag number of pan ⟨n, m⟩: its diagonal d = n + m starts at T(d), and it is the n-th pan down that diagonal. */
export const zigCode = ({ row, column }: Pan) => triangle(row + column) + row;

/** The diagonal that holds tally number k: the largest d with T(d) ≤ k. */
export const diagonalOf = (tallyNumber: number) => Math.floor((Math.sqrt(8 * tallyNumber + 1) - 1) / 2);

/** The pan that gets tally number k in the zig-zag: f(k) = ⟨n, m⟩. */
export const zigPan = (tallyNumber: number): Pan => {
  const denominator = diagonalOf(tallyNumber);
  const numerator = tallyNumber - triangle(denominator);
  return { row: numerator, column: denominator - numerator };
};

/** The pan of square shell s (max(n, m) = s), walked down column s and back along row s. */
const shellPan = (tallyNumber: number): Pan => {
  const shell = Math.floor(Math.sqrt(tallyNumber));
  const index = tallyNumber - shell * shell;
  return index <= shell ? { row: index, column: shell } : { row: shell, column: 2 * shell - index };
};

const shellCode = ({ row, column }: Pan) => {
  const shell = Math.max(row, column);
  return column === shell ? shell * shell + row : shell * shell + 2 * shell - column;
};

/** The k-th pan (from 0) that a raking order reaches. */
export const panAt = (order: ZigOrderId, tallyNumber: number): Pan => {
  const panInFirstRow = () => ({ row: 0, column: tallyNumber });
  const panInFirstColumn = () => ({ row: tallyNumber, column: 0 });
  const panOnZigzag = () => zigPan(tallyNumber);
  const panOnShell = () => shellPan(tallyNumber);
  return match(order)
    .with("rows", panInFirstRow)
    .with("columns", panInFirstColumn)
    .with("zigzag", panOnZigzag)
    .with("shells", panOnShell)
    .exhaustive();
};

/** The tally number a raking order gives pan ⟨n, m⟩, or null when that order never reaches it. */
export const numberIn = (order: ZigOrderId, pan: Pan): number | null => {
  const numberInFirstRow = () => (pan.row === 0 ? pan.column : null);
  const numberInFirstColumn = () => (pan.column === 0 ? pan.row : null);
  const numberOnZigzag = () => zigCode(pan);
  const numberOnShell = () => shellCode(pan);
  return match(order)
    .with("rows", numberInFirstRow)
    .with("columns", numberInFirstColumn)
    .with("zigzag", numberOnZigzag)
    .with("shells", numberOnShell)
    .exhaustive();
};

/** The first `count` pans of an order, in the order they get their numbers. */
export const walkOf = (order: ZigOrderId, count: number) => {
  const toPanInOrder = (index: number) => panAt(order, index);
  return map(range(count), toPanInOrder);
};

/** Rows (and columns) an order has touched after `count` steps: the farthest it got in each direction. */
export const reachOf = (order: ZigOrderId, count: number) => {
  const walk = walkOf(order, count);
  return {
    rows: count === 0 ? 0 : Math.max(...map(walk, "row")) + 1,
    columns: count === 0 ? 0 : Math.max(...map(walk, "column")) + 1,
  };
};

/** One diagonal passed on the way to pan ⟨n, m⟩: its index and how many pans it holds. */
export interface DiagonalLeg {
  readonly diagonal: number;
  readonly size: number;
}

const describeDiagonalLeg = (index: number) => ({ diagonal: index, size: index + 1 });

/** The diagonals before pan ⟨n, m⟩ (each counted whole), so its number is their total plus n. */
export const legsBefore = ({ row, column }: Pan): DiagonalLeg[] => map(range(row + column), describeDiagonalLeg);

/** Walking from number k back to its pan: subtract 1, 2, 3, … pans per diagonal while k still has enough. */
export const legsTo = (tallyNumber: number): DiagonalLeg[] => map(range(diagonalOf(tallyNumber)), describeDiagonalLeg);

export const legsTotal = (legs: DiagonalLeg[]) => sumBy(legs, "size");

/** The pans of the source's array: those with n + m ≤ 4, numbered 0 … 14. */
export const SOURCE_DIAGONALS = 5;
export const sourcePans = (diagonals = SOURCE_DIAGONALS) => walkOf("zigzag", triangle(diagonals));

/** A triple ⟨⟨n, m⟩, k⟩: the pair ⟨n, m⟩ labels a row of the big field, k a column. */
export interface Triple {
  readonly pair: Pan;
  readonly third: number;
}

/** Row of the big field that pair ⟨n, m⟩ labels (its own zig-zag number), and the triple's number. */
export const tripleRow = ({ pair }: Triple) => zigCode(pair);
export const tripleCode = (triple: Triple) => zigCode({ row: tripleRow(triple), column: triple.third });

/** Number → triple: undo the zig-zag twice. */
export const tripleOf = (code: number): Triple => {
  const big = zigPan(code);
  return { pair: zigPan(big.row), third: big.column };
};

/** KaTeX/plain of a pan and a triple. */
export const panTex = ({ row, column }: Pan) => `\\langle ${row}, ${column} \\rangle`;
export const tripleTex = ({ pair, third }: Triple) => `\\langle ${panTex(pair)}, ${third} \\rangle`;
export const panText = ({ row, column }: Pan) => `⟨${row}, ${column}⟩`;
