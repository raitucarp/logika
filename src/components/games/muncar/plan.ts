import { flatMap, map, max, min, range } from "lodash-es";
import { laneExit } from "./board";
import type { ScreenBox } from "./frame";
import { screenOf, SY } from "./geo";
import { balance } from "./slips";
import type { Slip, Spec } from "./types";

/**
 * Where everything stands for one text scale `k`: the floor window with
 * its walkway, the far stalls beyond the far edges (each at the end of its
 * class's diagonal), the shed of natural numbers in the empty corner below
 * the right edge, and the column of plaques in the empty corner below the
 * left edge. `box` is what the camera frames.
 */

/** Sprite height of in-world text at text scale 1 (a glyph is about 2/3 of it). */
export const TEXT = 0.3;
/** Height of a crate's top. */
export const CRATE_TOP = 0.5;
/** Rows kept for plaques (two tools, or the three ways to write a shed number). */
export const PLAQUE_ROWS = 3;

/** Widths (at text scale 1) of the texts that need room. */
export interface Dims {
  readonly crate: number;
  readonly far: number[];
  readonly plaque: number;
  readonly shed: number;
}

const WALK_BOTTOM = -3 / Math.sqrt(6);
const EDGE_SLOPE = 1 / Math.sqrt(3);

/** World height at which a label of screen height h sits just above a point whose top shows `rise` above it. */
export const labelY = (rise: number, height: number) => (rise + 0.08 + height / 2) / SY;

export function makePlan(spec: Spec, dimensions: Dims, k: number, isTall = false) {
  const { cols, rows } = spec;
  const text = TEXT * k;
  const crateLabelY = labelY(0.74, text);
  const top = screenOf([cols - 1, rows - 1]).sy + SY * crateLabelY + text / 2;
  const cornerSlips: Slip[] = [[-1.5, -1.5], [cols - 0.5, -1.5], [cols - 0.5, rows - 0.5], [-1.5, rows - 0.5]];
  const corners = map(cornerSlips, (slip) => screenOf(slip));

  const far = map(spec.far ?? [], (slip): { at: Slip; y: number } => {
    const exit = laneExit(spec, balance(slip)) ?? [0, 0];
    return { at: [exit[0] + 1.6, exit[1] + 1.6], y: labelY(0.9, text) };
  });
  const farBoxes = map(far, (entry, index) => {
    const screen = screenOf(entry.at, entry.y);
    return { sx0: screen.sx - (dimensions.far[index] * k) / 2, sx1: screen.sx + (dimensions.far[index] * k) / 2, sy1: screen.sy + text / 2 };
  });

  const shed = map(spec.shed ?? [], (_, index): Slip => [0.8 + 1.3 * index, -2.9]);
  const shedSign: Slip = [0.8 + 1.3 * shed.length, -2.9];
  const shedBoxes = map([...shed, ...(shed.length ? [shedSign] : [])], (slip) => {
    const screen = screenOf(slip);
    return { sx0: screen.sx - 0.6, sx1: screen.sx + Math.max(0.6, (dimensions.shed * k) / 2), sy0: screen.sy - 0.4, sy1: screen.sy + 0.9 + text };
  });

  const plaqueH = text * 1.1 + 0.16;
  const rowH = plaqueH + 0.14;
  const base = WALK_BOTTOM - 0.1;
  const columnTop = base + PLAQUE_ROWS * rowH;
  const right = Math.min(-0.6, -(columnTop - WALK_BOTTOM) / EDGE_SLOPE - 0.2);
  const plaqueW = dimensions.plaque * k + 0.4;
  // Tall canvases have room below the quay: two centred rows there instead of the corner column.
  const gridX = (index: number) => (index === 2 ? 0 : (index - 0.5) * (plaqueW + 0.2));
  const gridY = (index: number) => base - 0.2 - plaqueH / 2 - (index === 2 ? rowH : 0);
  const plaques = map(range(PLAQUE_ROWS), (index) =>
    isTall ? { sx: gridX(index), sy: gridY(index), isCentre: true } : { sx: right, sy: base + (index + 0.5) * rowH, isCentre: false }
  );
  const plaqueXs = isTall ? [-plaqueW - 0.1, plaqueW + 0.1] : [right - plaqueW];
  const plaqueLow = isTall ? gridY(2) - plaqueH / 2 - 0.05 : base;

  const xs = [...map(corners, "sx"), ...plaqueXs, ...map(farBoxes, "sx0"), ...map(farBoxes, "sx1"), ...flatMap(shedBoxes, ({ sx0, sx1 }) => [sx0, sx1])];
  const box: ScreenBox = {
    sx0: min(xs) ?? -4,
    sx1: max(xs) ?? 4,
    sy0: Math.min(plaqueLow, ...map(shedBoxes, "sy0")),
    sy1: max([top, ...map(farBoxes, "sy1"), ...map(shedBoxes, "sy1")]) ?? top,
  };
  return { k, text, crateLabelY, far, shed, shedSign, plaques, plaqueH, box };
}

export type Plan = ReturnType<typeof makePlan>;
