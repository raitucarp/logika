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
  kind: ItemKind;
  /** Item count (finite) or window size (endless sets). */
  n: number;
  endless: boolean;
  twoWays: boolean;
  far: boolean;
  /** Indices before which a gap opens (two trays). */
  breaks: number[];
  itemW: number;
  /** Widest number the far slot may show. */
  farW: number;
  signW: number;
  emptyW: number;
  dotsW: number;
}

export interface Cell {
  kind: CellKind;
  x: number;
  /** Item index, or ghost order (1, 2 going outwards; negative on the left). */
  i: number;
  w: number;
}

export interface RowPlan {
  z: number;
  dx: number;
  /** Size of the items (they grow with the text so they stay readable). */
  s: number;
  h: number;
  foot: number;
  cells: Cell[];
  labelAbove: boolean;
  /** Label centre relative to the item base (height, depth offset). */
  labelY: number;
  labelZ: number;
  signX: number;
  x0: number;
  x1: number;
  up: number;
  down: number;
}

const BAND = 1.05;

function rowCells(d: RowDims, dx: number, k: number, tall: boolean): Cell[] {
  const dots = Math.max(0.5, d.dotsW * k + 0.12);
  const ghosts = map(tall ? [1] : [1, 2], (i) => ({ kind: "ghost" as const, w: dx, i }));
  const ends = d.endless ? [...ghosts, { kind: "dots" as const, w: dots, i: 0 }] : [];
  const left = d.twoWays ? [...ends].reverse().map((c) => ({ ...c, i: -c.i })) : [];
  const core = d.n === 0 ? [{ kind: "empty" as const, w: d.emptyW * k + 0.5, i: 0 }] : map(Array.from({ length: d.n }), (_, i) => ({ kind: "item" as const, w: dx + (d.breaks.includes(i) ? 0.6 : 0), i }));
  const far = d.far ? [{ kind: "far" as const, w: Math.max(dx, d.farW * k + 0.24) + 0.3, i: 0 }] : [];
  const all = [...left, ...core, ...ends, ...far];
  const total = sum(map(all, "w"));
  const starts = all.reduce<number[]>((acc, c, j) => [...acc, j === 0 ? -total / 2 : acc[j - 1] + all[j - 1].w], []);
  return map(all, (c, j) => ({ kind: c.kind, i: c.i, w: c.kind === "item" ? dx : c.w, x: starts[j] + c.w - (c.kind === "item" ? dx : c.w) / 2 }));
}

/** Lays the rows out from the back; returns the rows and the screen depth below the last one. */
export function planRows(rows: RowDims[], k: number, tall: boolean) {
  const lh = SIZE.item * k;
  const placed = rows.reduce<RowPlan[]>((acc, d, r) => {
    const dx = Math.max(tall ? 0.8 : 0.95, d.itemW * k + 0.24);
    const cells = rowCells(d, dx, k, tall);
    const s = Math.min(2.2, Math.max(1, (dx - 0.1) / 0.85));
    const h = HEIGHT[d.kind] * s;
    const foot = FOOT * s;
    const labelAbove = r === 0;
    const labelY = labelAbove ? h + (lh / 2 + 0.06) / SY + (foot * SZ) / SY : 0.03;
    const labelZ = labelAbove ? 0 : foot + (lh / 2 + 0.06) / SZ;
    const up = labelAbove ? SY * labelY + lh / 2 : SY * h + SZ * foot;
    const down = labelAbove ? SZ * foot : SZ * labelZ + lh / 2;
    const prev = last(acc);
    const z = prev ? prev.z + (prev.down + BAND + up) / SZ : 0;
    const x0 = Math.min(...map(cells, (c) => c.x - c.w / 2));
    const x1 = Math.max(...map(cells, (c) => c.x + c.w / 2));
    const signX = x0 - 0.25 - (d.signW * k) / 2;
    return [...acc, { z, dx, s, h, foot, cells, labelAbove, labelY, labelZ, signX, x0: tall ? x0 : x0 - 0.5 - d.signW * k, x1, up, down }];
  }, []);
  const lastRow = placed[placed.length - 1];
  const bottom = lastRow ? -SZ * lastRow.z - lastRow.down : 0;
  const top = placed[0] ? -SZ * placed[0].z + placed[0].up : 0;
  return { rows: placed, top, bottom, x0: Math.min(...map(placed, "x0")), x1: Math.max(...map(placed, "x1")) };
}

export type RowsPlan = ReturnType<typeof planRows>;

/** Widest row (used to wrap the panel). */
export const rowsWidth = (p: RowsPlan) => p.x1 - p.x0;
