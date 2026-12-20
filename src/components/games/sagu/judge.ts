import * as THREE from "three";
import { map } from "lodash-es";
import { match } from "ts-pattern";
import type { Flow } from "./flow";
import { feasible, wantOf } from "./rules";
import type { OrderRun } from "./state";
import { chainText, fill, itemText, nameOf, routeText } from "./text";
import type { Carried } from "./travel";
import type { ClaimOrder, LineOrder, MakeOrder } from "./types";
import { jamWhy, kindWhy, lineFault, nelsonWhy, undefinedWhy } from "./verdict";

/**
 * Judges what arrives, what is refused and what is answered, and explains
 * each outcome by the concept. Wrong dishes and jams waste a batch; wrong
 * refusals and wrong answers are mistakes; both use up spare sago.
 */
export function createJudge(flow: Flow) {
  const { specification, labels, stations, state, scene, complete, penalize, reopen } = flow;
  const answers: Record<number, boolean> = {};
  const pots = specification.pots ?? [];
  const where = (pot: string | null) =>
    pot && scene.pots[pot]
      ? scene.pots[pot].group.position.clone().setY(0.6)
      : new THREE.Vector3(scene.plan.house.x, 1.2, scene.plan.house.z);

  const make = (orderRun: OrderRun, makeOrder: MakeOrder, route: string[], carried: Carried, pick: string | null) => {
    const { from, chain } = makeOrder;
    const want = wantOf(stations, makeOrder);
    const x = itemText(labels, from);
    if (want === null)
      return waste(orderRun, fill(labels.undefinedSent, { why: undefinedWhy(labels, stations, makeOrder) }));
    if (carried.jam)
      return waste(
        orderRun,
        jamWhy(labels, stations, carried, carried.at === carried.from) + nelsonWhy(labels, stations, makeOrder, route)
      );
    const got = carried.value ?? "";
    if (pick !== null) {
      const y = itemText(labels, stations[route[0]]?.map?.[from] ?? "");
      const variables = {
        x,
        y,
        z: got,
        pick,
        f: nameOf(stations, route[0]),
        g: nameOf(stations, route[1] ?? route[0]),
        r: chainText(stations, chain),
      };
      if (got !== pick) return waste(orderRun, fill(labels.wrongPot, variables));
      state.pots = { ...state.pots, [got]: [...(state.pots[got] ?? []), from] };
      return complete(orderRun, fill(labels.servedPot, variables), where(got));
    }
    if (got === want)
      return complete(
        orderRun,
        fill(labels.served, { r: routeText(stations, route), x, y: itemText(labels, got) }),
        where(null)
      );
    const variables = { r: routeText(stations, route), x, got: itemText(labels, got), want: itemText(labels, want) };
    return waste(orderRun, fill(labels.wrongDish, variables) + nelsonWhy(labels, stations, makeOrder, route));
  };

  const line = (orderRun: OrderRun, { need }: LineOrder, route: string[], outs: Carried[]) => {
    const pairPotWithSources = (pot: string): [string, string[]] => {
      const isValueOfPot = ({ value }: Carried) => value === pot;
      return [pot, map(outs.filter(isValueOfPot), "from")];
    };
    state.pots = Object.fromEntries(map(pots, pairPotWithSources));
    const fault = lineFault(labels, stations, route, need, pots, outs);
    if (fault) return waste(orderRun, fault);
    complete(orderRun, fill(labels.lineGood, { why: kindWhy(labels, stations, route, need, true) }), null);
  };

  const claimed = (orderRun: OrderRun, { need }: ClaimOrder, route: string[], outs: Carried[]) => {
    const pairPotWithSources = (pot: string): [string, string[]] => {
      const isValueOfPot = ({ value }: Carried) => value === pot;
      return [pot, map(outs.filter(isValueOfPot), "from")];
    };
    state.pots = Object.fromEntries(map(pots, pairPotWithSources));
    const isTruth = lineFault(labels, stations, route, need, pots, outs) === null;
    const why = kindWhy(labels, stations, route, need, isTruth);
    if (answers[orderRun.index] === isTruth) return complete(orderRun, fill(labels.claimRight, { why }), null);
    penalize(fill(labels.claimWrong, { why }), "wrong");
    complete(orderRun, "", null, false);
  };

  /** A batch is lost: the order goes back to the board with a fresh batch. */
  const waste = (orderRun: OrderRun, why: string) => {
    penalize(why, "wasted");
    if (!state.isDone) reopen(orderRun);
  };

  const outcome = (orderRun: OrderRun, route: string[], outs: Carried[], pick: string | null) => {
    const whenMake = (makeOrder: MakeOrder) => make(orderRun, makeOrder, route, outs[0], pick);
    const whenLine = (lineOrder: LineOrder) => line(orderRun, lineOrder, route, outs);
    const whenClaim = (claimOrder: ClaimOrder) => claimed(orderRun, claimOrder, route, outs);
    return match(specification.orders[orderRun.index])
      .with({ kind: "make" }, whenMake)
      .with({ kind: "line" }, whenLine)
      .with({ kind: "claim" }, whenClaim)
      .exhaustive();
  };

  const refuse = (orderRun: OrderRun) => {
    const order = specification.orders[orderRun.index];
    const isAllowed = feasible(specification, order);
    if (order.kind === "claim") return;
    if (!isAllowed) {
      const why =
        order.kind === "make"
          ? fill(labels.refusedRight, { why: undefinedWhy(labels, stations, order) })
          : labels.refusedLineRight;
      return complete(orderRun, why, new THREE.Vector3(scene.plan.panelAt.x, 1, scene.plan.panelAt.z));
    }
    const want = order.kind === "make" ? wantOf(stations, order) : null;
    const text =
      order.kind === "make"
        ? fill(labels.refusedWrong, {
            r: chainText(stations, order.chain),
            x: itemText(labels, order.from),
            y: itemText(labels, want ?? ""),
          })
        : labels.refusedLineWrong;
    penalize(text, "wrong");
  };

  /** Records the answer; the line then runs and `outcome` compares it with what really happens. */
  const claim = ({ index }: OrderRun, isYes: boolean) => {
    answers[index] = isYes;
  };

  return { outcome, refuse, claim };
}
