import { filter, indexOf, map, max } from "lodash-es";
import type {
  SchroederBernsteinCrossingView,
  SchroederBernsteinBerth,
  SchroederBernsteinTrip,
} from "./schroeder-bernstein-plan";
import { nameOf } from "./schroeder-bernstein-math";

/** Spacing of the berths, how far each harbour row lies from the strait's centre line, and the berth-label lanes (scene units). */
export const GAP = 0.85;
export const ROW_Z = 1.5;
/** Where a moored boat lies, measured from its harbour row towards the strait. */
export const MOOR = 0.42;
const LANE_NEAR = 0.5;
/** Neighbouring berth labels sit in two lanes this far apart, so two wide labels never touch. */
const LANE_STEP = 0.9;
/** Extra room before the berths beyond the view (in the mist). */
const MIST_GAP = 0.35;

export type StraitSide = "ternate" | "tidore";

export interface StraitBerthSpot {
  readonly side: StraitSide;
  /** Slot along the harbour; slots ≥ `shown` are berths beyond the view, in the mist. */
  readonly slot: number;
  readonly name: string;
  readonly x: number;
  /** z of the harbour row, of a boat moored there, and of the berth's label. */
  readonly z: number;
  readonly moorZ: number;
  readonly labelZ: number;
  readonly isBeyond: boolean;
}

export interface StraitBoatPlan {
  readonly side: StraitSide;
  readonly name: string;
  readonly home: StraitBerthSpot;
  readonly target: StraitBerthSpot;
}

export interface StraitLayout {
  readonly berths: StraitBerthSpot[];
  readonly boats: StraitBoatPlan[];
  /** The x of the leftmost and rightmost berth of either harbour. */
  readonly left: number;
  readonly right: number;
  /** Slot of the "…" mark after each harbour's last berth, or −1 for a small fleet. */
  readonly more: { ternate: number; tidore: number };
}

const sign = (side: StraitSide) => (side === "ternate" ? -1 : 1);

const isSlotBelowZero = ({ slot }: SchroederBernsteinTrip) => slot < 0;

/**
 * Places both harbours: Ternate's row at the back (−z), Tidore's at the front (+z), slot 0 on the left. A boat whose
 * berth lies beyond the view gets its own berth in the mist past the shown ones. `f` is Ternate's crossing, `g` Tidore's.
 */
export function straitLayout(
  firstView: SchroederBernsteinCrossingView,
  secondView: SchroederBernsteinCrossingView,
  isEndless: Readonly<Record<StraitSide, boolean>>
): StraitLayout {
  const shown = { ternate: secondView.berths.length, tidore: firstView.berths.length };
  const widest = max([shown.ternate, shown.tidore]) ?? 1;
  const x0 = (-(widest - 1) / 2) * GAP;
  const spot = (side: StraitSide, slot: number, name: string): StraitBerthSpot => {
    const isBeyond = slot >= shown[side];
    const sideSign = sign(side);
    return {
      side,
      slot,
      name,
      x: x0 + slot * GAP + (isBeyond ? MIST_GAP : 0),
      z: sideSign * ROW_Z,
      moorZ: sideSign * (ROW_Z - MOOR),
      labelZ: sideSign * (ROW_Z + LANE_NEAR + (slot % 2) * LANE_STEP),
      isBeyond,
    };
  };
  const row = (side: StraitSide, { berths }: SchroederBernsteinCrossingView) => {
    const placeBerth = ({ berth }: SchroederBernsteinBerth, index: number) => spot(side, index, nameOf(berth));
    return map(berths, placeBerth);
  };
  const home = { ternate: row("ternate", secondView), tidore: row("tidore", firstView) };

  const trips = (side: StraitSide, { trips }: SchroederBernsteinCrossingView) => {
    const far: StraitSide = side === "ternate" ? "tidore" : "ternate";
    const out = filter(trips, isSlotBelowZero);
    const planBoatTrip = (trip: SchroederBernsteinTrip, index: number): StraitBoatPlan => ({
      side,
      name: nameOf(trip.boat),
      home: home[side][index],
      target: trip.slot >= 0 ? home[far][trip.slot] : spot(far, shown[far] + indexOf(out, trip), nameOf(trip.target)),
    });
    return map(trips, planBoatTrip);
  };
  const boats = [...trips("ternate", firstView), ...trips("tidore", secondView)];
  const mist = filter(map(boats, "target"), "isBeyond");
  const extra = (side: StraitSide) => filter(mist, { side }).length;
  const berths = [...home.ternate, ...home.tidore, ...mist];
  const more = (side: StraitSide) => (isEndless[side] ? shown[side] + extra(side) : -1);
  const xValues = map(berths, "x");
  return {
    berths,
    boats,
    left: Math.min(...xValues),
    right: Math.max(...xValues) + (isEndless.ternate || isEndless.tidore ? GAP : 0),
    more: { ternate: more("ternate"), tidore: more("tidore") },
  };
}

/** Where the "…" mark of a harbour stands (x of its slot, on the label lane). */
export const moreSpot = ({ more, berths }: StraitLayout, side: StraitSide) => {
  const slot = more[side];
  const ref = berths[0];
  const x0 = ref ? ref.x - ref.slot * GAP : 0;
  return { x: x0 + slot * GAP + MIST_GAP, z: sign(side) * (ROW_Z + LANE_NEAR + (slot % 2) * LANE_STEP) };
};
