import * as THREE from "three";
import { forEach } from "lodash-es";
import { P, match } from "ts-pattern";
import { panelOf } from "./card";
import { startPoint } from "./paths";
import { routeOf, type Stations } from "./rules";
import type { Scene } from "./scene";
import type { SessionState, Target } from "./state";
import { fromOf } from "./text";
import type { Labels, Spec } from "./types";

/**
 * Keeps the village in step with the session state: the order board, the
 * chosen order's line on the walkway and its batches waiting at the start,
 * the pot counts, and the hover ring and lift.
 */
export function createView(scene: Scene, spec: Spec, stations: Stations, labels: Labels, state: SessionState) {
  const { orders } = spec;
  const { stationAt, markAt, panel, showWaiting, plan } = scene;
  const ringAt = (target: Target): THREE.Vector3 | null =>
    match(target)
      .with({ station: P.string }, ({ station }) => stationAt[station]?.clone().setZ((stationAt[station]?.z ?? 0) + 0.66) ?? null)
      .with({ pot: P.string }, ({ pot }) => scene.pots[pot]?.group.position.clone() ?? null)
      .otherwise(() => null);

  const syncHover = () => {
    const target = state.isDone ? null : state.hover;
    markAt(target ? ringAt(target) : null, target?.pot ? 0.8 : 1);
    forEach(scene.stations, ({ setHot }, id) => setHot(target?.station === id));
    forEach(scene.pots, ({ setHot }, id) => setHot(target?.pot === id));
    panel.highlight(target?.tab ?? null, target?.button ?? null);
  };

  /** The line to draw: the chosen order's route (laid and claim lines come from their chain). */
  const lineOf = (): string[] => {
    const run = state.chosen === null ? null : state.runs[state.chosen];
    if (!run || run.status !== "open") return [];
    const order = orders[run.index];
    return match(order)
      .with({ kind: "claim" }, ({ chain }) => routeOf(chain))
      .with({ kind: "make", laid: true }, ({ chain }) => routeOf(chain))
      .otherwise(() => run.route);
  };

  const sync = () => {
    panel.show(panelOf(spec, stations, labels, state));
    scene.route.show(lineOf(), null);
    const run = state.chosen === null ? null : state.runs[state.chosen];
    showWaiting(run && run.status === "open" ? fromOf(orders[run.index]) : [], startPoint(plan));
    forEach(scene.pots, ({ setCount }, id) => setCount(state.pots[id]?.length ?? 0));
    syncHover();
  };

  return { sync, syncHover };
}

export type View = ReturnType<typeof createView>;
