import { flatMap, map, max, min, range } from "lodash-es";
import { laneExit } from "./board";
import type { ScreenBox } from "./frame";
import { screenOf, screenY } from "./geometry";
import { balance } from "./slips";
import type { Slip, Specification } from "./types";

interface Entry {
  at: Slip;
  y: number;
}

interface ListShedBoxEdgesInput {
  screenX0: number;
  screenX1: number;
}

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
export interface Dimensions {
  readonly crate: number;
  readonly far: number[];
  readonly plaque: number;
  readonly shed: number;
}

const WALK_BOTTOM = -3 / Math.sqrt(6);
const EDGE_SLOPE = 1 / Math.sqrt(3);

/** World height at which a label of screen height h sits just above a point whose top shows `rise` above it. */
export const labelY = (rise: number, height: number) => (rise + 0.08 + height / 2) / screenY;

const placeShedCrate = (_: number, index: number): Slip => [0.8 + 1.3 * index, -2.9];
const listShedBoxEdges = ({ screenX0, screenX1 }: ListShedBoxEdgesInput) => [screenX0, screenX1];

export function makePlan(specification: Specification, dimensions: Dimensions, textScale: number, isTall = false) {
  const { columns, rows } = specification;
  const text = TEXT * textScale;
  const crateLabelY = labelY(0.74, text);
  const top = screenOf([columns - 1, rows - 1]).screenY + screenY * crateLabelY + text / 2;
  const cornerSlips: Slip[] = [
    [-1.5, -1.5],
    [columns - 0.5, -1.5],
    [columns - 0.5, rows - 0.5],
    [-1.5, rows - 0.5],
  ];
  const createCorner = (slip: Slip) => screenOf(slip);
  const corners = map(cornerSlips, createCorner);
  const placeFarStall = (slip: Slip): { at: Slip; y: number } => {
    const exit = laneExit(specification, balance(slip)) ?? [0, 0];
    return { at: [exit[0] + 1.6, exit[1] + 1.6], y: labelY(0.9, text) };
  };

  const far = map(specification.far ?? [], placeFarStall);
  const createFarBox = (entry: Entry, index: number) => {
    const screen = screenOf(entry.at, entry.y);
    return {
      screenX0: screen.screenX - (dimensions.far[index] * textScale) / 2,
      screenX1: screen.screenX + (dimensions.far[index] * textScale) / 2,
      screenY1: screen.screenY + text / 2,
    };
  };
  const farBoxes = map(far, createFarBox);

  const shed = map(specification.shed ?? [], placeShedCrate);
  const shedSign: Slip = [0.8 + 1.3 * shed.length, -2.9];
  const createShedBox = (slip: Slip) => {
    const screen = screenOf(slip);
    return {
      screenX0: screen.screenX - 0.6,
      screenX1: screen.screenX + Math.max(0.6, (dimensions.shed * textScale) / 2),
      screenY0: screen.screenY - 0.4,
      screenY1: screen.screenY + 0.9 + text,
    };
  };
  const shedBoxes = map([...shed, ...(shed.length ? [shedSign] : [])], createShedBox);

  const plaqueHeight = text * 1.1 + 0.16;
  const rowHeight = plaqueHeight + 0.14;
  const base = WALK_BOTTOM - 0.1;
  const columnTop = base + PLAQUE_ROWS * rowHeight;
  const right = Math.min(-0.6, -(columnTop - WALK_BOTTOM) / EDGE_SLOPE - 0.2);
  const plaqueWidth = dimensions.plaque * textScale + 0.4;
  // Tall canvases have room below the quay: two centred rows there instead of the corner column.
  const gridX = (index: number) => (index === 2 ? 0 : (index - 0.5) * (plaqueWidth + 0.2));
  const gridY = (index: number) => base - 0.2 - plaqueHeight / 2 - (index === 2 ? rowHeight : 0);
  const createPlaque = (index: number) =>
    isTall
      ? { screenX: gridX(index), screenY: gridY(index), isCentre: true }
      : { screenX: right, screenY: base + (index + 0.5) * rowHeight, isCentre: false };
  const plaques = map(range(PLAQUE_ROWS), createPlaque);
  const plaqueXValues = isTall ? [-plaqueWidth - 0.1, plaqueWidth + 0.1] : [right - plaqueWidth];
  const plaqueLow = isTall ? gridY(2) - plaqueHeight / 2 - 0.05 : base;

  const xValues = [
    ...map(corners, "screenX"),
    ...plaqueXValues,
    ...map(farBoxes, "screenX0"),
    ...map(farBoxes, "screenX1"),
    ...flatMap(shedBoxes, listShedBoxEdges),
  ];
  const box: ScreenBox = {
    screenX0: min(xValues) ?? -4,
    screenX1: max(xValues) ?? 4,
    screenY0: Math.min(plaqueLow, ...map(shedBoxes, "screenY0")),
    screenY1: max([top, ...map(farBoxes, "screenY1"), ...map(shedBoxes, "screenY1")]) ?? top,
  };
  return { textScale, text, crateLabelY, far, shed, shedSign, plaques, plaqueHeight, box };
}

export type Plan = ReturnType<typeof makePlan>;
