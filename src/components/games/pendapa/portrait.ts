import { compact, flatMap, map, max, some } from "lodash-es";
import { at, plaqueYValues, TEXT, WIDE, type Spots } from "./layout";
import type { Specification, TaskKind } from "./types";

/**
 * Portrait phones: the wide band is restacked into rows, top to bottom —
 * the order plate, the two scribes with their plaques, and between them an
 * aisle that holds the gong (or the grand chest, or the bench) with its sign.
 * The verdict places stand below the scribes' corners, then come the lontar
 * slots, then the work area, where the sentence tiles and the mat-and-tray
 * share the same floor (they never show at the same time). Each row keeps the
 * labels above it clear of the bodies below it. Rows a level does not use are
 * left out, so the camera frames it tighter. Pillars, trees and the gate are
 * dropped; the floor grows to carry the rows.
 */

/** Sideways place of the scribes, the verdict places, the slots and the tile columns. */
const SCRIBE_HEIGHT = 3.1;
const VERDICT_HEIGHT = 4.4;
const SLOT_HEIGHT = 3.2;
const TILE_HEIGHT = 3.3;
/** Depth between tile rows: each name lies on its tile, so the rows can sit close. */
const TILE_ROW = 1.26;
/** Depth below a body at which the crate's written set (≈ 1.3 high) no longer covers it. */
const CLEAR_LABEL = 4.3;

const readDepth = ([depth]: [number, number]) => depth;

export function portraitSpots(specification: Specification, ui: number): Spots {
  const { tasks, bench } = specification;
  const has = (taskKind: TaskKind) => some(tasks, { kind: taskKind });
  const shouldArgue = has("argue");
  const hasVerdicts = has("judge") || has("sort");
  const isMiddle = shouldArgue || !!specification.grand || !!bench;
  const hasWork = has("pack") || has("unpack") || has("sort");
  const hasHands = has("pack") || has("unpack");

  const scribeDepth = 2.4;
  // The aisle item's sign hangs just below the plaques; the verdict places stand below the scribes' feet.
  const middleDepth = scribeDepth + 2.1;
  const verdictDepth = scribeDepth + 3.4;
  const slotsDepth = max(compact([middleDepth + 1.5, hasVerdicts && verdictDepth + 2])) ?? middleDepth;
  const rugDepth =
    max(compact([scribeDepth + 1.6, isMiddle && middleDepth + CLEAR_LABEL, shouldArgue && slotsDepth + 1.9])) ??
    scribeDepth;
  const trayDepth = rugDepth + 3.3;
  const tilesDepth = slotsDepth + 1.45;
  const createTile = (index: number) => {
    const createTileSpot = (height: number) => at(tilesDepth + index * TILE_ROW, height);
    return map([-TILE_HEIGHT, 0, TILE_HEIGHT], createTileSpot);
  };
  const tiles = flatMap([0, 1, 2, 3], createTile);
  const tray = (index: number, count: number) => at(trayDepth, (index - (count - 1) / 2) * 1.8);
  // Without courier work the courier waits beside Juru Kanan, inside the frame.
  const waiting = hasWork ? at(trayDepth, 4.6) : at(scribeDepth + 1, 5);
  const working = hasWork ? at(rugDepth + 1.3, 3.4) : waiting;

  // The floor grows (as a diamond) until it carries every footprint that this level shows.
  const rows: [number, number][] = compact([
    [scribeDepth, SCRIBE_HEIGHT + 1.5],
    hasVerdicts && [verdictDepth, VERDICT_HEIGHT + 0.8],
    shouldArgue && [slotsDepth, SLOT_HEIGHT + 1.3],
    shouldArgue && [tilesDepth + 3 * TILE_ROW, TILE_HEIGHT + 0.8],
    hasWork && [rugDepth, 2],
    hasHands && [trayDepth, 3.4],
  ]);
  const firstDepth = scribeDepth - 1;
  const lastDepth = (max(map(rows, readDepth)) ?? scribeDepth) + 0.9;
  const center = (firstDepth + lastDepth) / 2;
  const measureRowReach = ([depth, sideReach]: [number, number]) => Math.abs(depth - center) + sideReach;
  const reach = max(map(rows, measureRowReach)) ?? 7;
  const plate = plaqueYValues(ui).top + 0.3 + (TEXT.sign * ui) / 2;
  const createSlot = (height: number) => at(slotsDepth, height);

  return {
    isPortrait: true,
    gong: at(middleDepth, 0),
    gongSignY: WIDE.gongSignY,
    grand: at(middleDepth, 0),
    // Just above the chest's lid: its two lines stay below the scribes' plaques.
    grandSignY: 1.22,
    slots: map([-SLOT_HEIGHT, 0, SLOT_HEIGHT], createSlot),
    rug: at(rugDepth, 0),
    board: at(scribeDepth, 0, plate),
    courierHome: waiting,
    courierWork: working,
    tiles,
    tray,
    station: {
      kiri: at(scribeDepth, -SCRIBE_HEIGHT),
      kanan: at(scribeDepth, SCRIBE_HEIGHT),
      both: at(middleDepth, 0),
      tolak: at(verdictDepth, VERDICT_HEIGHT),
      terima: at(verdictDepth, -VERDICT_HEIGHT),
    },
    floor: { center: at(center, 0), scale: Math.max(1, (Math.max(reach, lastDepth - center) + 0.4) / 7) },
  };
}
