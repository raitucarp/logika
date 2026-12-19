import { last, map, sum } from "lodash-es";
import type { ItemKind } from "./types";

/**
 * Where the rows stand in the courtyard frame. The site group is turned
 * 45°, so local x runs straight across the screen and a point at height y
 * and depth z shows at sy = SY·y − SZ·z. Rows run across (row 0 at the
 * back); the top row carries its labels above the items, the others carry
 * them below, and a band is left between rows for the link ropes. The
 * panel (rule cards, keypad, buttons) lies in front, see `panel-plan.ts`.
 */

export const SY = Math.sqrt(2 / 3);
export const SZ = 1 / Math.sqrt(3);
/** World height of each kind of in-world text at text scale 1. */
export const SIZE = { item: 0.3, sign: 0.28, dots: 0.4, button: 0.3, key: 0.32, card: 0.3, sub: 0.26 };
export const MIN_SIZE = 0.26;
/** Half depth of an item's footprint. */
export const FOOT = 0.3;
/** Height of each kind of item (world units). */
export const HEIGHT: Record<ItemKind, number> = { tamu: 0.8, piring: 0.12, kobokan: 0.22, dulang: 0.34, tudung: 0.44, tikar: 0.06, giliran: 0.32 };

export type CellKind = "item" | "ghost" | "dots" | "far" | "empty";

/** A row as measured at text scale 1. */
export interface RowDims {
  readonly kind: ItemKind;
  /** Item count (finite) or window size (endless sets). */
  readonly n: number;
  readonly endless: boolean;
  readonly hasTwoWays: boolean;
  readonly isFar: boolean;
  /** Indices before which a gap opens (two trays). */
  readonly breaks: number[];
  readonly itemW: number;
  /** Widest number the far slot may show. */
  readonly farW: number;
  readonly signW: number;
  readonly emptyW: number;
  readonly dotsW: number;
}

export interface Cell {
  readonly kind: CellKind;
  readonly x: number;
  /** Item index, or ghost order (1, 2 going outwards; negative on the left). */
  readonly i: number;
  readonly w: number;
}

export interface RowPlan {
  readonly z: number;
  readonly dx: number;
  /** Size of the items (they grow with the text so they stay readable). */
  readonly s: number;
  readonly h: number;
  readonly foot: number;
  readonly cells: Cell[];
  readonly isLabelAbove: boolean;
  /** Label centre relative to the item base (height, depth offset). */
  readonly labelY: number;
  readonly labelZ: number;
  readonly signX: number;
  readonly x0: number;
  readonly x1: number;
  readonly up: number;
  readonly down: number;
}

const BAND = 1.05;

function rowCells(rowDims: RowDims, dx: number, k: number, isTall: boolean): Cell[] {
  const { dotsW, endless, hasTwoWays, n, emptyW, breaks, farW, isFar } = rowDims;
  const dots = Math.max(0.5, dotsW * k + 0.12);
  const ghosts = map(isTall ? [1] : [1, 2], (index) => ({ kind: "ghost" as const, w: dx, i: index }));
  const ends = endless ? [...ghosts, { kind: "dots" as const, w: dots, i: 0 }] : [];
  const left = hasTwoWays ? [...ends].reverse().map((end) => ({ ...end, i: -end.i })) : [];
  const core = n === 0 ? [{ kind: "empty" as const, w: emptyW * k + 0.5, i: 0 }] : map(Array.from({ length: n }), (_, index) => ({ kind: "item" as const, w: dx + (breaks.includes(index) ? 0.6 : 0), i: index }));
  const far = isFar ? [{ kind: "far" as const, w: Math.max(dx, farW * k + 0.24) + 0.3, i: 0 }] : [];
  const all = [...left, ...core, ...ends, ...far];
  const total = sum(map(all, "w"));
  const starts = all.reduce<number[]>((acc, c, j) => [...acc, j === 0 ? -total / 2 : acc[j - 1] + all[j - 1].w], []);
  return map(all, ({ kind, i, w }, index) => ({ kind, i, w: kind === "item" ? dx : w, x: starts[index] + w - (kind === "item" ? dx : w) / 2 }));
}

/** Lays the rows out from the back; returns the rows and the screen depth below the last one. */
export function planRows(rows: RowDims[], k: number, isCurrentlyTall: boolean) {
  const lh = SIZE.item * k;
  const placed = rows.reduce<RowPlan[]>((acc, rowDims, r) => {
    const { itemW, kind, signW } = rowDims;
    const dx = Math.max(isCurrentlyTall ? 0.8 : 0.95, itemW * k + 0.24);
    const cells = rowCells(rowDims, dx, k, isCurrentlyTall);
    const s = Math.min(2.2, Math.max(1, (dx - 0.1) / 0.85));
    const height = HEIGHT[kind] * s;
    const foot = FOOT * s;
    const isLabelAbove = r === 0;
    const labelY = isLabelAbove ? height + (lh / 2 + 0.06) / SY + (foot * SZ) / SY : 0.03;
    const labelZ = isLabelAbove ? 0 : foot + (lh / 2 + 0.06) / SZ;
    const up = isLabelAbove ? SY * labelY + lh / 2 : SY * height + SZ * foot;
    const down = isLabelAbove ? SZ * foot : SZ * labelZ + lh / 2;
    const previous = last(acc);
    const z = previous ? previous.z + (previous.down + BAND + up) / SZ : 0;
    const x0 = Math.min(...map(cells, ({ x, w }) => x - w / 2));
    const x1 = Math.max(...map(cells, ({ x, w }) => x + w / 2));
    const signX = x0 - 0.25 - (signW * k) / 2;
    return [...acc, { z, dx, s, h: height, foot, cells, isLabelAbove, labelY, labelZ, signX, x0: isCurrentlyTall ? x0 : x0 - 0.5 - signW * k, x1, up, down }];
  }, []);
  const lastRow = placed[placed.length - 1];
  const bottom = lastRow ? -SZ * lastRow.z - lastRow.down : 0;
  const top = placed[0] ? -SZ * placed[0].z + placed[0].up : 0;
  return { rows: placed, top, bottom, x0: Math.min(...map(placed, "x0")), x1: Math.max(...map(placed, "x1")) };
}

export type RowsPlan = ReturnType<typeof planRows>;

/** Widest row (used to wrap the panel). */
export const rowsWidth = ({ x1, x0 }: RowsPlan) => x1 - x0;
