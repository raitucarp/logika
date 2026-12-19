import { filter, flatMap, includes, indexOf, map } from "lodash-es";
import { match } from "ts-pattern";
import { SOLID } from "./grid";

/**
 * Courtyard projections, pure math. Wide canvases show the true isometric
 * diamond; narrow ones turn the courtyard 45° so its grid lines run along the
 * screen (a 3/4 view): rows stack downwards, foreshortened to 1/√3, and the
 * long side of the map stands upright. Screen offsets: x right, y up.
 */

const UP = 2 / Math.sqrt(6);
const DEPTH = 1 / Math.sqrt(3);

export type LookKind = "floor" | "tray" | "altar" | "gate" | "spring" | "exit" | "tag";

/** Label centre height (y, courtyard units) above its tile and placement rank (lower keeps its spot). */
export const LOOK: Record<LookKind, { y: number; rank: number }> = {
  gate: { y: 1.72, rank: 0 },
  altar: { y: 1.05, rank: 1 },
  spring: { y: 0.92, rank: 2 },
  exit: { y: 0.8, rank: 3 },
  tray: { y: 0.72, rank: 4 },
  floor: { y: 0.6, rank: 5 },
  tag: { y: -0.08, rank: 6 },
};

/** Height of the pilgrim's floating bag and its top for a bag scale. */
export const BAG_Y = 1.5;
export const bagTop = (grow: number) => BAG_Y + 0.3 * grow;
/** Spacing of the bag's relics (in bag units, see avatar.ts). */
export const BAG_STEP = 0.38;

/** 0: grid x runs right, z down. 1: grid z runs right, x up (the start usually sits low). "iso": the diamond. */
export type Proj = 0 | 1 | "iso";
export type Turn = 0 | 1;
export const projAngle = (proj: Proj) => (proj === "iso" ? 0 : Math.PI / 4 + (proj * Math.PI) / 2);

/** Screen offset of a courtyard point for a projection. */
export const project = (proj: Proj, x: number, y: number, z: number) =>
  match(proj)
    .with("iso", () => ({ sx: (x - z) / Math.SQRT2, sy: UP * y - (x + z) / Math.sqrt(6) }))
    .with(0, () => ({ sx: x, sy: UP * y - DEPTH * z }))
    .with(1, () => ({ sx: z, sy: UP * y + DEPTH * x }))
    .exhaustive();

/** Grid step that moves one way on screen: keys follow the screen in the turned views. */
export const turnStep = (proj: Proj, direction: { readonly x: number; readonly z: number }) => (proj === 1 ? { x: -direction.z, z: direction.x } : direction);

export interface Anchor {
  readonly x: number;
  readonly z: number;
  readonly kind: LookKind;
}

/**
 * Every tile a label can float over: walkable tiles (dropped relics) plus
 * fixtures. `trays` tells, per altar in reading order, whether it is a tray.
 */
export function anchorsOf(rows: string[], trays: boolean[]): Anchor[] {
  const cells = flatMap(rows, (row, z) => map(row.split(""), (ch, x) => ({ x, z, ch })));
  const altars = filter(cells, { ch: "A" });
  const altarKind = (c: (typeof cells)[number]): LookKind => (trays[indexOf(altars, c)] ? "tray" : "altar");
  const kindOf = (c: (typeof cells)[number]): LookKind =>
    match(c.ch)
      .with("G", () => "gate" as const)
      .with("o", () => "spring" as const)
      .with("X", () => "exit" as const)
      .with("A", () => altarKind(c))
      .otherwise(() => "floor" as const);
  return map(filter(cells, ({ ch }) => !includes(SOLID, ch)), (cell) => ({ x: cell.x, z: cell.z, kind: kindOf(cell) }));
}

/** Courtyards with more trays than this name the relics on tray labels by one letter. */
export const shortTrays = (trays: number) => trays > 4;

/** Horizontal shift that keeps a label of half width `hw` centred at `cx` inside [left, right]. */
export const clampShift = (cx: number, hw: number, left: number, right: number) =>
  hw * 2 >= right - left ? (left + right) / 2 - cx : Math.min(0, right - hw - cx) + Math.max(0, left + hw - cx);
