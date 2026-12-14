import { filter, find, map, some } from "lodash-es";
import type { SbnFleet, SbnRule } from "@/data/schema/schroder-lab";
import { displayed, inView, slotOf, type Elem } from "./sbn-math";
import { apply, collision, preimages } from "./sbn-rules";

/** One way of crossing: boats of `from` berth at the harbour of `to` by `rule`. */
export interface SbnCrossing {
  from: SbnFleet;
  to: SbnFleet;
  rule: SbnRule;
}

/** A boat shown, the berth it takes, and whether that berth is shown too. */
export interface SbnTrip {
  boat: Elem;
  target: Elem;
  /** Where the target stands along the far harbour (see `slotOf`), or −1 if it lies beyond the view. */
  slot: number;
}

/** What a berth shown holds after the crossing. */
export type SbnBerthState = "taken" | "beyond" | "empty" | "crowded";

export interface SbnBerth {
  berth: Elem;
  state: SbnBerthState;
  /** The boats that take it (exact; may lie beyond the view). */
  boats: Elem[];
}

export interface SbnCrossingView {
  trips: SbnTrip[];
  berths: SbnBerth[];
  /** Two boats sharing a berth, if the berthing is not one-to-one. */
  clash: ReturnType<typeof collision>;
  injective: boolean;
}

/** The trips of the boats shown and the state of the berths shown, for one crossing. */
export function crossingView(c: SbnCrossing, window: number): SbnCrossingView {
  const trips = map(displayed(c.from, window), (boat): SbnTrip => {
    const target = apply(c.rule, boat);
    return { boat, target, slot: slotOf(c.to, window, target) };
  });
  const berths = map(displayed(c.to, window), (berth): SbnBerth => {
    const boats = preimages(c.rule, c.from, berth);
    const state = boats.length > 1 ? "crowded" : boats.length === 0 ? "empty" : some(boats, (b) => inView(c.from, window, b)) ? "taken" : "beyond";
    return { berth, state, boats };
  });
  const clash = collision(c.rule, c.from);
  return { trips, berths, clash, injective: clash === null };
}

/** Berths shown in a given state. */
export const berthsIn = (v: SbnCrossingView, state: SbnBerthState) => map(filter(v.berths, { state }), "berth");

/** The trip of a boat shown, if any. */
export const tripOf = (v: SbnCrossingView, boatKey: (e: Elem) => boolean) => find(v.trips, (t) => boatKey(t.boat));
