import { filter, flatMap, includes, indexOf, map, max, min, minBy } from "lodash-es";
import { match } from "ts-pattern";
import { SOLID } from "./grid";

/**
 * Portrait (phone) layout, pure math. On narrow canvases the courtyard is
 * turned 45° so its grid lines run along the screen (a 3/4 view): rows then
 * stack downwards, foreshortened to 1/√3, and the long side of the map can be
 * laid upright. Labels grow to a fixed size in courtyard units and float just
 * above their object. Landscape keeps the true isometric diamond untouched.
 */

/** Canvases narrower than this (width / height) get the portrait layout. */
export const PORTRAIT_ASPECT = 1.1;
const HUD_SHARE = 0.22;
const FOOT_SHARE = 0.11;
const MARGIN = 0.2;
const UP = 2 / Math.sqrt(6);
const DEPTH = 1 / Math.sqrt(3);
/** The engine widens portrait views by 1.25 / aspect; framing divides it back out. */
const ENGINE_WIDEN = 1.25;

export type LookKind = "floor" | "tray" | "altar" | "gate" | "spring" | "exit" | "tag";

/** Portrait label centre height (y, courtyard units), sprite height (h) and placement rank. */
export const LOOK: Record<LookKind, { y: number; h: number; rank: number }> = {
  gate: { y: 1.72, h: 0.48, rank: 0 },
  altar: { y: 1.05, h: 0.48, rank: 1 },
  tray: { y: 0.72, h: 0.48, rank: 2 },
  exit: { y: 0.8, h: 0.48, rank: 3 },
  spring: { y: 0.92, h: 0.48, rank: 4 },
  floor: { y: 0.6, h: 0.48, rank: 5 },
  tag: { y: -0.08, h: 0.28, rank: 6 },
};
/** The pilgrim's floating bag grows by this much in portrait (tags included). */
export const BAG_GROW = 1.6;

/** 0: grid x runs right, z down. 1: grid z runs right, x up (the start usually sits low). */
export type Turn = 0 | 1;
export const turnAngle = (turn: Turn) => Math.PI / 4 + (turn * Math.PI) / 2;

/** Screen offset (x right, y up) of a courtyard point for a turn. */
export const boardScreen = (turn: Turn, x: number, y: number, z: number) =>
  turn === 0 ? { sx: x, sy: UP * y - DEPTH * z } : { sx: z, sy: UP * y + DEPTH * x };

/** Grid step that moves one way on screen: keys follow the screen in portrait. */
export const turnStep = (turn: Turn, dir: { x: number; z: number }) => (turn === 0 ? dir : { x: -dir.z, z: dir.x });

export interface Anchor {
  x: number;
  z: number;
  kind: LookKind;
}

export interface Box {
  sx0: number;
  sx1: number;
  sy0: number;
  sy1: number;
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
  return map(filter(cells, (c) => !includes(SOLID, c.ch)), (c) => ({ x: c.x, z: c.z, kind: kindOf(c) }));
}

/** Screen box of the playable floor (outer walls cropped) and every label's top. */
export function portraitBox(cols: number, rows: number, turn: Turn, anchors: Anchor[]): Box {
  const corners = [boardScreen(turn, 0.5, 0, 0.5), boardScreen(turn, cols - 1.5, 0, rows - 1.5)];
  const tops = map(anchors, (a) => {
    const look = LOOK[a.kind];
    return boardScreen(turn, a.x, look.y, a.z).sy + look.h / 2;
  });
  return {
    sx0: min(map(corners, "sx")) ?? 0,
    sx1: max(map(corners, "sx")) ?? 1,
    sy0: min(map(corners, "sy")) ?? 0,
    sy1: max([...map(corners, "sy"), ...tops]) ?? 1,
  };
}

/** Half the visible screen height that fits the box between the HUD band and the button band. */
export const halfVisible = (box: Box, aspect: number) =>
  Math.max((box.sx1 - box.sx0 + 2 * MARGIN) / 2 / aspect, (box.sy1 - box.sy0 + 2 * MARGIN) / 2 / (1 - HUD_SHARE - FOOT_SHARE));

/** The turn that shows the courtyard largest on this canvas. */
export function pickTurn(cols: number, rows: number, anchors: Anchor[], aspect: number): Turn {
  const turns: Turn[] = [0, 1];
  return minBy(turns, (t) => halfVisible(portraitBox(cols, rows, t, anchors), aspect)) ?? 0;
}

/**
 * Camera for the box: ground point under the screen centre and the half
 * height to hand the stage (which multiplies it by 1.25 / aspect).
 */
export function portraitView(box: Box, aspect: number) {
  const half = halfVisible(box, aspect);
  const sx = (box.sx0 + box.sx1) / 2;
  const sy = (box.sy0 + box.sy1) / 2 + half * (HUD_SHARE - FOOT_SHARE);
  const center = { x: (Math.SQRT2 * sx - Math.sqrt(6) * sy) / 2, z: (-Math.SQRT2 * sx - Math.sqrt(6) * sy) / 2 };
  return { center, halfHeight: (half * aspect) / ENGINE_WIDEN, half, sx, sy };
}

/** Visible screen band between the HUD and the buttons for a view, inset sideways by `pad`. */
export const bandOf = (view: ReturnType<typeof portraitView>, aspect: number, pad: number): Box => ({
  sx0: view.sx - view.half * aspect + pad,
  sx1: view.sx + view.half * aspect - pad,
  sy0: view.sy - view.half + 2 * view.half * FOOT_SHARE,
  sy1: view.sy + view.half - 2 * view.half * HUD_SHARE,
});

/** Courtyards with more trays than this name the relics on tray labels by one letter in portrait. */
export const shortTrays = (trays: number) => trays > 4;

/** Horizontal shift that keeps a label of half width `hw` centred at `cx` inside [left, right]. */
export const clampShift = (cx: number, hw: number, left: number, right: number) =>
  hw * 2 >= right - left ? (left + right) / 2 - cx : Math.min(0, right - hw - cx) + Math.max(0, left + hw - cx);
