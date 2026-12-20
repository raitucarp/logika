import { filter, flatMap, includes, indexOf, map } from "lodash-es";
import { match } from "ts-pattern";
import { SOLID } from "./grid";
import type { TileCoordinate } from "../engine/types";

interface IsOpenCellInput {
  symbol: string;
}

interface Cell {
  x: number;
  z: number;
  symbol: string;
}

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
export type Projection = 0 | 1 | "iso";
export type Turn = 0 | 1;
export const projectionAngle = (projection: Projection) =>
  projection === "iso" ? 0 : Math.PI / 4 + (projection * Math.PI) / 2;

/** Screen offset of a courtyard point for a projection. */
export const project = (projection: Projection, x: number, y: number, z: number) => {
  const projectIsometric = () => ({ screenX: (x - z) / Math.SQRT2, screenY: UP * y - (x + z) / Math.sqrt(6) });
  const whenZero = () => ({ screenX: x, screenY: UP * y - DEPTH * z });
  const whenOne = () => ({ screenX: z, screenY: UP * y + DEPTH * x });
  return match(projection).with("iso", projectIsometric).with(0, whenZero).with(1, whenOne).exhaustive();
};

/** Grid step that moves one way on screen: keys follow the screen in the turned views. */
export const turnStep = (projection: Projection, direction: TileCoordinate) =>
  projection === 1 ? { x: -direction.z, z: direction.x } : direction;

export interface Anchor {
  readonly x: number;
  readonly z: number;
  readonly kind: LookKind;
}

const createCell = (row: string, z: number) => {
  const createSymbolCell = (symbol: string, x: number) => ({ x, z, symbol });
  return map(row.split(""), createSymbolCell);
};
const whenGate = () => "gate" as const;
const whenSpring = () => "spring" as const;
const whenX = () => "exit" as const;
const otherwiseFloor = () => "floor" as const;
const isOpenCell = ({ symbol }: IsOpenCellInput) => !includes(SOLID, symbol);

/**
 * Every tile a label can float over: walkable tiles (dropped relics) plus
 * fixtures. `trays` tells, per altar in reading order, whether it is a tray.
 */
export function anchorsOf(rows: string[], trays: boolean[]): Anchor[] {
  const cells = flatMap(rows, createCell);
  const altars = filter(cells, { symbol: "A" });
  const altarKind = (cell: (typeof cells)[number]): LookKind => (trays[indexOf(altars, cell)] ? "tray" : "altar");
  const kindOf = (cell: (typeof cells)[number]): LookKind => {
    const whenAltar = () => altarKind(cell);
    return match(cell.symbol)
      .with("G", whenGate)
      .with("o", whenSpring)
      .with("X", whenX)
      .with("A", whenAltar)
      .otherwise(otherwiseFloor);
  };
  const createAnchor = (cell: Cell) => ({ x: cell.x, z: cell.z, kind: kindOf(cell) });
  return map(filter(cells, isOpenCell), createAnchor);
}

/** Courtyards with more trays than this name the relics on tray labels by one letter. */
export const shortTrays = (trays: number) => trays > 4;

/** Horizontal shift that keeps a label of half width `hw` centred at `cx` inside [left, right]. */
export const clampShift = (centerX: number, halfWidth: number, left: number, right: number) =>
  halfWidth * 2 >= right - left
    ? (left + right) / 2 - centerX
    : Math.min(0, right - halfWidth - centerX) + Math.max(0, left + halfWidth - centerX);
