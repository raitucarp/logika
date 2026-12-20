import { filter, find, map, some } from "lodash-es";
import { P, match } from "ts-pattern";
import type { SchroederBernsteinFleet, SchroederBernsteinRule } from "@/data/schema/schroder-lab";
import { displayed, inView, slotOf, type Element } from "./schroeder-bernstein-math";
import { apply, collision, preimages } from "./schroeder-bernstein-rules";

/** One way of crossing: boats of `from` berth at the harbour of `to` by `rule`. */
export interface SchroederBernsteinCrossing {
  readonly from: SchroederBernsteinFleet;
  readonly to: SchroederBernsteinFleet;
  readonly rule: SchroederBernsteinRule;
}

/** A boat shown, the berth it takes, and whether that berth is shown too. */
export interface SchroederBernsteinTrip {
  readonly boat: Element;
  readonly target: Element;
  /** Where the target stands along the far harbour (see `slotOf`), or −1 if it lies beyond the view. */
  readonly slot: number;
}

/** What a berth shown holds after the crossing. */
export type SchroederBernsteinBerthState = "taken" | "beyond" | "empty" | "crowded";

export interface SchroederBernsteinBerth {
  readonly berth: Element;
  readonly state: SchroederBernsteinBerthState;
  /** The boats that take it (exact; may lie beyond the view). */
  readonly boats: Element[];
}

export interface SchroederBernsteinCrossingView {
  readonly trips: SchroederBernsteinTrip[];
  readonly berths: SchroederBernsteinBerth[];
  /** Two boats sharing a berth, if the berthing is not one-to-one. */
  readonly clash: ReturnType<typeof collision>;
  readonly isInjective: boolean;
}

const whenNoVisitors = () => "empty" as const;
const whenManyVisitors = () => "crowded" as const;
const whenVisitorInView = () => "taken" as const;
const otherwiseState = () => "beyond" as const;

/** The trips of the boats shown and the state of the berths shown, for one crossing. */
export function crossingView(crossing: SchroederBernsteinCrossing, window: number): SchroederBernsteinCrossingView {
  const createTrip = (boat: Element): SchroederBernsteinTrip => {
    const target = apply(crossing.rule, boat);
    return { boat, target, slot: slotOf(crossing.to, window, target) };
  };
  const trips = map(displayed(crossing.from, window), createTrip);
  const createBerth = (berth: Element): SchroederBernsteinBerth => {
    const boats = preimages(crossing.rule, crossing.from, berth);
    const hasVisibleVisitor = (visitors: Element[]) => {
      const isVisitorInView = (element: Element) => inView(crossing.from, window, element);
      return some(visitors, isVisitorInView);
    };
    const state = match(boats)
      .with([], whenNoVisitors)
      .with([P._, P._, ...P.array()], whenManyVisitors)
      .when(hasVisibleVisitor, whenVisitorInView)
      .otherwise(otherwiseState);
    return { berth, state, boats };
  };
  const berths = map(displayed(crossing.to, window), createBerth);
  const clash = collision(crossing.rule, crossing.from);
  return { trips, berths, clash, isInjective: clash === null };
}

/** Berths shown in a given state. */
export const berthsIn = ({ berths }: SchroederBernsteinCrossingView, state: SchroederBernsteinBerthState) =>
  map(filter(berths, { state }), "berth");

type BoatKeyFunction = (element: Element) => boolean;

/** The trip of a boat shown, if any. */
export const tripOf = ({ trips }: SchroederBernsteinCrossingView, boatKey: BoatKeyFunction) => {
  const isTripOfBoat = ({ boat }: SchroederBernsteinTrip) => boatKey(boat);
  return find(trips, isTripOfBoat);
};
