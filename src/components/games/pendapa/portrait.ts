import { flatMap, map, max, some } from "lodash-es";
import { at, plaqueYs, TEXT, WIDE, type Spots } from "./layout";
import type { Spec, TaskKind } from "./types";

/**
 * Portrait phones: the wide band is restacked into rows, top to bottom —
 * the order plate, the two scribes with their plaques, the elders' row
 * (verdict places flanking the gong, the grand chest or the bench), the
 * lontar slots, then the work area, where the sentence tiles and the
 * mat-and-tray share the same floor (they never show at the same time).
 * Rows a level does not use are left out, so the camera frames it tighter.
 * Pillars, trees and the gate are dropped; the floor grows to carry the rows.
 */

/** Sideways place of the scribes, the verdict places, the slots and the tile columns. */
const SCRIBE_H = 1.9;
const VERDICT_H = 4.4;
const SLOT_H = 3.2;
const TILE_H = 3.3;

export function portraitSpots(spec: Spec, ui: number): Spots {
  const has = (k: TaskKind) => some(spec.tasks, { kind: k });
  const argue = has("argue");
  const back = argue || has("judge") || has("sort") || !!spec.grand || !!spec.bench;
  const work = has("pack") || has("unpack") || has("sort");
  const hands = has("pack") || has("unpack");

  const rScribe = 2.4;
  const rBack = back ? rScribe + 2.1 : rScribe;
  const rSlots = argue ? rBack + 1.5 : rBack;
  const rTiles = rSlots + 1.45;
  // The bench's sign hangs low, so the crate's label keeps further from it than from the gong's.
  const lowSign = !!spec.bench && !argue && !spec.grand;
  const rMat = (argue ? rSlots : rBack) + (back ? (lowSign ? 3.1 : 2.3) : 3.6);
  const rTray = rMat + 3.6;
  const tiles = flatMap([0, 1, 2, 3], (i) => map([-TILE_H, 0, TILE_H], (h) => at(rTiles + i * 1.36, h)));
  const tray = (i: number, count: number) => at(rTray, (i - (count - 1) / 2) * 1.8);

  // The floor grows (as a diamond) until it carries every footprint that this level shows.
  const rLast = max([rScribe + 1, back ? rBack + 1 : 0, argue ? rTiles + 3 * 1.36 + 0.8 : 0, work ? rMat + 1.6 : 0, hands ? rTray + 0.7 : 0]) ?? 9;
  const rFirst = rScribe - 1;
  const center = (rFirst + rLast) / 2;
  const reach = max(map(
    [
      [rScribe, SCRIBE_H + 1.4],
      [rBack, VERDICT_H + 0.8],
      [argue ? rSlots : rBack, SLOT_H + 1.3],
      [hands ? rTray : rBack, hands ? 3.4 : 0],
    ],
    ([r, h]) => Math.abs(r - center) + h
  )) ?? 7;
  const plate = plaqueYs(ui).top + 0.3 + (TEXT.sign * ui) / 2;

  return {
    portrait: true,
    gong: at(rBack, 0),
    gongSignY: WIDE.gongSignY,
    grand: at(rBack, 0),
    grandSignY: WIDE.gongSignY,
    slots: map([-SLOT_H, 0, SLOT_H], (h) => at(rSlots, h)),
    mat: at(rMat, 0),
    board: at(rScribe, 0, plate),
    courierHome: at(rTray, 4.6),
    courierWork: at(rMat + 1.3, 3.4),
    tiles,
    tray,
    station: {
      kiri: at(rScribe, -SCRIBE_H),
      kanan: at(rScribe, SCRIBE_H),
      both: at(rBack, 0),
      tolak: at(rBack, VERDICT_H),
      terima: at(rBack, -VERDICT_H),
    },
    floor: { center: at(center, 0), scale: Math.max(1, (Math.max(reach, rLast - center) + 0.4) / 7) },
  };
}
