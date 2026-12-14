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
export function createJudge(f: Flow) {
  const { spec, labels, stations, state, scene } = f;
  const answers: Record<number, boolean> = {};
  const pots = spec.pots ?? [];
  const where = (pot: string | null) => (pot && scene.pots[pot] ? scene.pots[pot].group.position.clone().setY(0.6) : new THREE.Vector3(scene.plan.house.x, 1.2, scene.plan.house.z));

  const make = (r: OrderRun, o: MakeOrder, route: string[], c: Carried, pick: string | null) => {
    const want = wantOf(stations, o);
    const x = itemText(labels, o.from);
    if (want === null) return waste(r, fill(labels.undefinedSent, { why: undefinedWhy(labels, stations, o) }));
    if (c.jam) return waste(r, jamWhy(labels, stations, c, c.at === c.from) + nelsonWhy(labels, stations, o, route));
    const got = c.value ?? "";
    if (pick !== null) {
      const y = itemText(labels, stations[route[0]]?.map?.[o.from] ?? "");
      const vars = { x, y, z: got, pick, f: nameOf(stations, route[0]), g: nameOf(stations, route[1] ?? route[0]), r: chainText(stations, o.chain) };
      if (got !== pick) return waste(r, fill(labels.wrongPot, vars));
      state.pots = { ...state.pots, [got]: [...(state.pots[got] ?? []), o.from] };
      return f.complete(r, fill(labels.servedPot, vars), where(got));
    }
    if (got === want) return f.complete(r, fill(labels.served, { r: routeText(stations, route), x, y: itemText(labels, got) }), where(null));
    const vars = { r: routeText(stations, route), x, got: itemText(labels, got), want: itemText(labels, want) };
    return waste(r, fill(labels.wrongDish, vars) + nelsonWhy(labels, stations, o, route));
  };

  const line = (r: OrderRun, o: LineOrder, route: string[], outs: Carried[]) => {
    state.pots = Object.fromEntries(map(pots, (p) => [p, map(outs.filter((c) => c.value === p), "from")]));
    const fault = lineFault(labels, stations, route, o.need, pots, outs);
    if (fault) return waste(r, fault);
    f.complete(r, fill(labels.lineGood, { why: kindWhy(labels, stations, route, o.need, true) }), null);
  };

  const claimed = (r: OrderRun, o: ClaimOrder, route: string[], outs: Carried[]) => {
    state.pots = Object.fromEntries(map(pots, (p) => [p, map(outs.filter((c) => c.value === p), "from")]));
    const truth = lineFault(labels, stations, route, o.need, pots, outs) === null;
    const why = kindWhy(labels, stations, route, o.need, truth);
    if (answers[r.index] === truth) return f.complete(r, fill(labels.claimRight, { why }), null);
    f.penalize(fill(labels.claimWrong, { why }), "wrong");
    f.complete(r, "", null, false);
  };

  /** A batch is lost: the order goes back to the board with a fresh batch. */
  const waste = (r: OrderRun, why: string) => {
    f.penalize(why, "wasted");
    if (!state.done) f.reopen(r);
  };

  const outcome = (r: OrderRun, route: string[], outs: Carried[], pick: string | null) =>
    match(spec.orders[r.index])
      .with({ kind: "make" }, (o) => make(r, o, route, outs[0], pick))
      .with({ kind: "line" }, (o) => line(r, o, route, outs))
      .with({ kind: "claim" }, (o) => claimed(r, o, route, outs))
      .exhaustive();

  const refuse = (r: OrderRun) => {
    const o = spec.orders[r.index];
    const can = feasible(spec, o);
    if (o.kind === "claim") return;
    if (!can) {
      const why = o.kind === "make" ? fill(labels.refusedRight, { why: undefinedWhy(labels, stations, o) }) : labels.refusedLineRight;
      return f.complete(r, why, new THREE.Vector3(scene.plan.panelAt.x, 1, scene.plan.panelAt.z));
    }
    const want = o.kind === "make" ? wantOf(stations, o) : null;
    const text =
      o.kind === "make" ? fill(labels.refusedWrong, { r: chainText(stations, o.chain), x: itemText(labels, o.from), y: itemText(labels, want ?? "") }) : labels.refusedLineWrong;
    f.penalize(text, "wrong");
  };

  /** Records the answer; the line then runs and `outcome` compares it with what really happens. */
  const claim = (r: OrderRun, yes: boolean) => {
    answers[r.index] = yes;
  };

  return { outcome, refuse, claim };
}
