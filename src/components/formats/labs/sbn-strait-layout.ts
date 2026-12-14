import { filter, indexOf, map, max } from "lodash-es";
import type { SbnCrossingView } from "./sbn-plan";
import { nameOf } from "./sbn-math";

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
  side: StraitSide;
  /** Slot along the harbour; slots ≥ `shown` are berths beyond the view, in the mist. */
  slot: number;
  name: string;
  x: number;
  /** z of the harbour row, of a boat moored there, and of the berth's label. */
  z: number;
  moorZ: number;
  labelZ: number;
  beyond: boolean;
}

export interface StraitBoatPlan {
  side: StraitSide;
  name: string;
  home: StraitBerthSpot;
  target: StraitBerthSpot;
}

export interface StraitLayout {
  berths: StraitBerthSpot[];
  boats: StraitBoatPlan[];
  /** The x of the leftmost and rightmost berth of either harbour. */
  left: number;
  right: number;
  /** Slot of the "…" mark after each harbour's last berth, or −1 for a small fleet. */
  more: { ternate: number; tidore: number };
}

const sign = (side: StraitSide) => (side === "ternate" ? -1 : 1);

/**
 * Places both harbours: Ternate's row at the back (−z), Tidore's at the front (+z), slot 0 on the left. A boat whose
 * berth lies beyond the view gets its own berth in the mist past the shown ones. `f` is Ternate's crossing, `g` Tidore's.
 */
export function straitLayout(f: SbnCrossingView, g: SbnCrossingView, endless: { ternate: boolean; tidore: boolean }): StraitLayout {
  const shown = { ternate: g.berths.length, tidore: f.berths.length };
  const widest = max([shown.ternate, shown.tidore]) ?? 1;
  const x0 = (-(widest - 1) / 2) * GAP;
  const spot = (side: StraitSide, slot: number, name: string): StraitBerthSpot => {
    const beyond = slot >= shown[side];
    const s = sign(side);
    return {
      side,
      slot,
      name,
      x: x0 + slot * GAP + (beyond ? MIST_GAP : 0),
      z: s * ROW_Z,
      moorZ: s * (ROW_Z - MOOR),
      labelZ: s * (ROW_Z + LANE_NEAR + (slot % 2) * LANE_STEP),
      beyond,
    };
  };
  const row = (side: StraitSide, v: SbnCrossingView) => map(v.berths, (b, i) => spot(side, i, nameOf(b.berth)));
  const home = { ternate: row("ternate", g), tidore: row("tidore", f) };

  const trips = (side: StraitSide, v: SbnCrossingView) => {
    const far: StraitSide = side === "ternate" ? "tidore" : "ternate";
    const out = filter(v.trips, (t) => t.slot < 0);
    return map(v.trips, (t, i): StraitBoatPlan => ({
      side,
      name: nameOf(t.boat),
      home: home[side][i],
      target: t.slot >= 0 ? home[far][t.slot] : spot(far, shown[far] + indexOf(out, t), nameOf(t.target)),
    }));
  };
  const boats = [...trips("ternate", f), ...trips("tidore", g)];
  const mist = filter(map(boats, "target"), "beyond");
  const extra = (side: StraitSide) => filter(mist, { side }).length;
  const berths = [...home.ternate, ...home.tidore, ...mist];
  const more = (side: StraitSide) => (endless[side] ? shown[side] + extra(side) : -1);
  const xs = map(berths, "x");
  return { berths, boats, left: Math.min(...xs), right: Math.max(...xs) + (endless.ternate || endless.tidore ? GAP : 0), more: { ternate: more("ternate"), tidore: more("tidore") } };
}

/** Where the "…" mark of a harbour stands (x of its slot, on the label lane). */
export const moreSpot = (layout: StraitLayout, side: StraitSide) => {
  const slot = layout.more[side];
  const ref = layout.berths[0];
  const x0 = ref ? ref.x - ref.slot * GAP : 0;
  return { x: x0 + slot * GAP + MIST_GAP, z: sign(side) * (ROW_Z + LANE_NEAR + (slot % 2) * LANE_STEP) };
};
