import { filter, find, map, some } from "lodash-es";
import { P, match } from "ts-pattern";
import type { SbnFleet, SbnRule } from "@/data/schema/schroder-lab";
import { displayed, inView, slotOf, type Elem } from "./sbn-math";
import { apply, collision, preimages } from "./sbn-rules";

/** One way of crossing: boats of `from` berth at the harbour of `to` by `rule`. */
export interface SbnCrossing {
  readonly from: SbnFleet;
  readonly to: SbnFleet;
  readonly rule: SbnRule;
}

/** A boat shown, the berth it takes, and whether that berth is shown too. */
export interface SbnTrip {
  readonly boat: Elem;
  readonly target: Elem;
  /** Where the target stands along the far harbour (see `slotOf`), or −1 if it lies beyond the view. */
  readonly slot: number;
}

/** What a berth shown holds after the crossing. */
export type SbnBerthState = "taken" | "beyond" | "empty" | "crowded";

export interface SbnBerth {
  readonly berth: Elem;
  readonly state: SbnBerthState;
  /** The boats that take it (exact; may lie beyond the view). */
  readonly boats: Elem[];
}

export interface SbnCrossingView {
  readonly trips: SbnTrip[];
  readonly berths: SbnBerth[];
  /** Two boats sharing a berth, if the berthing is not one-to-one. */
  readonly clash: ReturnType<typeof collision>;
  readonly isInjective: boolean;
}

/** The trips of the boats shown and the state of the berths shown, for one crossing. */
export function crossingView(c: SbnCrossing, window: number): SbnCrossingView {
  const trips = map(displayed(c.from, window), (boat): SbnTrip => {
    const target = apply(c.rule, boat);
    return { boat, target, slot: slotOf(c.to, window, target) };
  });
  const berths = map(displayed(c.to, window), (berth): SbnBerth => {
    const boats = preimages(c.rule, c.from, berth);
    const state = match(boats)
      .with([], () => "empty" as const)
      .with([P._, P._, ...P.array()], () => "crowded" as const)
      .when((bs) => some(bs, (b) => inView(c.from, window, b)), () => "taken" as const)
      .otherwise(() => "beyond" as const);
    return { berth, state, boats };
  });
  const clash = collision(c.rule, c.from);
  return { trips, berths, clash, isInjective: clash === null };
}

/** Berths shown in a given state. */
export const berthsIn = ({ berths }: SbnCrossingView, state: SbnBerthState) => map(filter(berths, { state }), "berth");

/** The trip of a boat shown, if any. */
export const tripOf = ({ trips }: SbnCrossingView, boatKey: (e: Elem) => boolean) => find(trips, ({ boat }) => boatKey(boat));
