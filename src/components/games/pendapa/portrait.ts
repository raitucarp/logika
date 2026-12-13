import { compact, flatMap, map, max, some } from "lodash-es";
import { at, plaqueYs, TEXT, WIDE, type Spots } from "./layout";
import type { Spec, TaskKind } from "./types";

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
const SCRIBE_H = 3.1;
const VERDICT_H = 4.4;
const SLOT_H = 3.2;
const TILE_H = 3.3;
/** Depth between tile rows: each name lies on its tile, so the rows can sit close. */
const TILE_ROW = 1.26;
/** Depth below a body at which the crate's written set (≈ 1.3 high) no longer covers it. */
const CLEAR_LABEL = 4.3;

export function portraitSpots(spec: Spec, ui: number): Spots {
  const has = (k: TaskKind) => some(spec.tasks, { kind: k });
  const argue = has("argue");
  const verdicts = has("judge") || has("sort");
  const middle = argue || !!spec.grand || !!spec.bench;
  const work = has("pack") || has("unpack") || has("sort");
  const hands = has("pack") || has("unpack");

  const rScribe = 2.4;
  // The aisle item's sign hangs just below the plaques; the verdict places stand below the scribes' feet.
  const rMiddle = rScribe + 2.1;
  const rVerdict = rScribe + 3.4;
  const rSlots = max(compact([rMiddle + 1.5, verdicts && rVerdict + 2])) ?? rMiddle;
  const rMat = max(compact([rScribe + 1.6, middle && rMiddle + CLEAR_LABEL, argue && rSlots + 1.9])) ?? rScribe;
  const rTray = rMat + 3.3;
  const rTiles = rSlots + 1.45;
  const tiles = flatMap([0, 1, 2, 3], (i) => map([-TILE_H, 0, TILE_H], (h) => at(rTiles + i * TILE_ROW, h)));
  const tray = (i: number, count: number) => at(rTray, (i - (count - 1) / 2) * 1.8);
  // Without courier work the courier waits beside Juru Kanan, inside the frame.
  const waiting = work ? at(rTray, 4.6) : at(rScribe + 1, 5);
  const working = work ? at(rMat + 1.3, 3.4) : waiting;

  // The floor grows (as a diamond) until it carries every footprint that this level shows.
  const rows: [number, number][] = compact([
    [rScribe, SCRIBE_H + 1.5],
    verdicts && [rVerdict, VERDICT_H + 0.8],
    argue && [rSlots, SLOT_H + 1.3],
    argue && [rTiles + 3 * TILE_ROW, TILE_H + 0.8],
    work && [rMat, 2],
    hands && [rTray, 3.4],
  ]);
  const rFirst = rScribe - 1;
  const rLast = (max(map(rows, ([r]) => r)) ?? rScribe) + 0.9;
  const center = (rFirst + rLast) / 2;
  const reach = max(map(rows, ([r, h]) => Math.abs(r - center) + h)) ?? 7;
  const plate = plaqueYs(ui).top + 0.3 + (TEXT.sign * ui) / 2;

  return {
    portrait: true,
    gong: at(rMiddle, 0),
    gongSignY: WIDE.gongSignY,
    grand: at(rMiddle, 0),
    // Just above the chest's lid: its two lines stay below the scribes' plaques.
    grandSignY: 1.22,
    slots: map([-SLOT_H, 0, SLOT_H], (h) => at(rSlots, h)),
    mat: at(rMat, 0),
    board: at(rScribe, 0, plate),
    courierHome: waiting,
    courierWork: working,
    tiles,
    tray,
    station: {
      kiri: at(rScribe, -SCRIBE_H),
      kanan: at(rScribe, SCRIBE_H),
      both: at(rMiddle, 0),
      tolak: at(rVerdict, VERDICT_H),
      terima: at(rVerdict, -VERDICT_H),
    },
    floor: { center: at(center, 0), scale: Math.max(1, (Math.max(reach, rLast - center) + 0.4) / 7) },
  };
}
