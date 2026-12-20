import * as THREE from "three";
import { constant, forEach } from "lodash-es";
import { P, match } from "ts-pattern";
import { panelOf } from "./card";
import { startPoint } from "./paths";
import { routeOf, type Stations } from "./stations";
import type { Scene } from "./scene";
import type { SessionState, Target } from "./state";
import { fromOf } from "./text";
import type { Labels, Specification, ClaimOrder } from "./types";
import type { Station } from "./station";
import type { Pot } from "./ends";

interface WhenWithStationInput {
  station: string;
}

interface WhenWithPotInput {
  pot: string;
}

interface WhenMakeAndLaidInput {
  chain: string[];
}

const whenClaim = ({ chain }: ClaimOrder) => routeOf(chain);
const whenMakeAndLaid = ({ chain }: WhenMakeAndLaidInput) => routeOf(chain);

/**
 * Keeps the village in step with the session state: the order board, the
 * chosen order's line on the walkway and its batches waiting at the start,
 * the pot counts, and the hover ring and lift.
 */
export function createView(
  scene: Scene,
  specification: Specification,
  stations: Stations,
  labels: Labels,
  state: SessionState
) {
  const { orders } = specification;
  const { stationAt, markAt, panel, showWaiting, plan } = scene;
  const ringAt = (target: Target): THREE.Vector3 | null => {
    const whenWithStation = ({ station }: WhenWithStationInput) =>
      stationAt[station]?.clone().setZ((stationAt[station]?.z ?? 0) + 0.66) ?? null;
    const whenWithPot = ({ pot }: WhenWithPotInput) => scene.pots[pot]?.group.position.clone() ?? null;
    return match(target)
      .with({ station: P.string }, whenWithStation)
      .with({ pot: P.string }, whenWithPot)
      .otherwise(constant(null));
  };

  const synchronizeHover = () => {
    const target = state.isDone ? null : state.hover;
    markAt(target ? ringAt(target) : null, target?.pot ? 0.8 : 1);
    const setHotStation = ({ setHot }: Station, id: string) => setHot(target?.station === id);
    forEach(scene.stations, setHotStation);
    const setHotPot = ({ setHot }: Pot, id: string) => setHot(target?.pot === id);
    forEach(scene.pots, setHotPot);
    panel.highlight(target?.tab ?? null, target?.button ?? null);
  };

  /** The line to draw: the chosen order's route (laid and claim lines come from their chain). */
  const lineOf = (): string[] => {
    const run = state.chosen === null ? null : state.runs[state.chosen];
    if (!run || run.status !== "open") return [];
    const order = orders[run.index];
    return match(order)
      .with({ kind: "claim" }, whenClaim)
      .with({ kind: "make", laid: true }, whenMakeAndLaid)
      .otherwise(constant(run.route));
  };

  const synchronize = () => {
    panel.show(panelOf(specification, stations, labels, state));
    scene.route.show(lineOf(), null);
    const run = state.chosen === null ? null : state.runs[state.chosen];
    showWaiting(run && run.status === "open" ? fromOf(orders[run.index]) : [], startPoint(plan));
    const setCountPot = ({ setCount }: Pot, id: string) => setCount(state.pots[id]?.length ?? 0);
    forEach(scene.pots, setCountPot);
    synchronizeHover();
  };

  return { synchronize, synchronizeHover };
}

export type View = ReturnType<typeof createView>;
