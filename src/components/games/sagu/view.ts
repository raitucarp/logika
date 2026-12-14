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
  const ringAt = (t: Target): THREE.Vector3 | null =>
    match(t)
      .with({ station: P.string }, ({ station }) => scene.stationAt[station]?.clone().setZ((scene.stationAt[station]?.z ?? 0) + 0.66) ?? null)
      .with({ pot: P.string }, ({ pot }) => scene.pots[pot]?.group.position.clone() ?? null)
      .otherwise(() => null);

  const syncHover = () => {
    const t = state.done ? null : state.hover;
    scene.markAt(t ? ringAt(t) : null, t?.pot ? 0.8 : 1);
    forEach(scene.stations, (st, id) => st.setHot(t?.station === id));
    forEach(scene.pots, (p, id) => p.setHot(t?.pot === id));
    scene.panel.highlight(t?.tab ?? null, t?.button ?? null);
  };

  /** The line to draw: the chosen order's route (laid and claim lines come from their chain). */
  const lineOf = (): string[] => {
    const run = state.chosen === null ? null : state.runs[state.chosen];
    if (!run || run.status !== "open") return [];
    const o = spec.orders[run.index];
    return match(o)
      .with({ kind: "claim" }, (c) => routeOf(c.chain))
      .with({ kind: "make", laid: true }, (m) => routeOf(m.chain))
      .otherwise(() => run.route);
  };

  const sync = () => {
    scene.panel.show(panelOf(spec, stations, labels, state));
    scene.route.show(lineOf(), null);
    const run = state.chosen === null ? null : state.runs[state.chosen];
    scene.showWaiting(run && run.status === "open" ? fromOf(spec.orders[run.index]) : [], startPoint(scene.plan));
    forEach(scene.pots, (p, id) => p.setCount(state.pots[id]?.length ?? 0));
    syncHover();
  };

  return { sync, syncHover };
}

export type View = ReturnType<typeof createView>;
