import * as THREE from "three";
import { map, sortedLastIndex } from "lodash-es";

/** The hull's half-length along x, how high its deck stands on the trestles, and where the flag row stands. */
export const HULL_HALF = 3.1;
export const DECK_Y = 0.62;
export const ROW_Z = 1.75;
/** Top of the mast, its sail furled along the boom while the boat is inspected. */
export const MAST_TOP = 2.35;
export const MAST_X = 0.5;
/** The outriggers' distance from the hull's centre line. */
export const OUTRIGGER_Z = 0.95;
/**
 * Three pole heights, cycling along the row, so that each tag stands on another tier than both its neighbours
 * and a tag's nearest neighbour on its own tier is three flags away: none of the thirteen tags ever touch.
 */
const POLES = [0.9, 1.55, 2.2];
const GAP = 0.5;
/** Extra space between the four groups of checks: ring (8), order (3), inverse (1), completeness (1). */
const GROUP_GAP = 0.3;
/** How far above a pole's top its tag's lower edge floats. */
export const TAG_LIFT = 0.08;
export const FLAG_COUNT = 13;

/** Where flag i stands and how tall its pole is (the thirteen in the order of Indah's list). */
export interface FlagSpot {
  readonly x: number;
  readonly z: number;
  readonly pole: number;
}

const groupOf = (index: number) => sortedLastIndex([8, 11, 12], index);

const measureFlagOffset = (_: unknown, index: number) => index * GAP + groupOf(index) * GROUP_GAP;

/** The thirteen flag spots, centred on the hull. */
export const FLAG_SPOTS: FlagSpot[] = (() => {
  const raw = map(Array.from({ length: FLAG_COUNT }), measureFlagOffset);
  const mid = (raw[0] + raw[FLAG_COUNT - 1]) / 2;
  const describeFlagSpot = (x: number, index: number) => ({ x: x - mid, z: ROW_Z, pole: POLES[index % 3] });
  return map(raw, describeFlagSpot);
})();

/**
 * Where the two figures stand: Indah with her checklist by the stern end of the row, Haruna by the bow end, both a
 * step behind the flags (between the row and the outrigger), so neither widens the view nor hides a flag.
 */
export const INDAH_AT = new THREE.Vector3(FLAG_SPOTS[0].x + 0.3, 0, ROW_Z - 0.5);
export const HARUNA_AT = new THREE.Vector3(FLAG_SPOTS[FLAG_COUNT - 1].x - 0.3, 0, ROW_Z - 0.5);
export const FIGURE_HEIGHT = 1.2;

/**
 * Box (root frame) round everything meaningful: the hull with its outriggers and mast, the flag row with every
 * tag's anchor, and both figures. The tags' own extent is added at fit time, in screen units.
 */
export const BEACH_BOUNDS = new THREE.Box3(
  new THREE.Vector3(Math.min(-HULL_HALF - 0.3, FLAG_SPOTS[0].x - 0.1), 0, -OUTRIGGER_Z - 0.2),
  new THREE.Vector3(
    Math.max(HULL_HALF + 0.3, FLAG_SPOTS[FLAG_COUNT - 1].x + 0.5),
    Math.max(POLES[2] + TAG_LIFT, MAST_TOP),
    ROW_Z + 0.3
  )
);
