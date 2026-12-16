import { includes } from "lodash-es";
import { shownFrac } from "./frac";
import type { Scene } from "./scene";
import type { SessionState } from "./state";
import { plaquesOf } from "./text";
import type { Labels, Spec } from "./types";
import { syncFloor } from "./view-floor";
import { syncRuler } from "./view-ruler";

/**
 * Keeps the yard in step with the session state: the zone of the step, the
 * plaques of the step (the chosen tool lit, the hovered one sunk), and the
 * pieces of the floor or the ruler.
 */
export function createView(spec: Spec, labels: Labels, scene: Scene) {
  const gapText = (state: SessionState) => (state.gap.kind === "root2" ? labels.root2 : shownFrac(`${state.gap.at.p}/${state.gap.at.q}`));

  const syncPlaques = (state: SessionState) => {
    const step = spec.steps[state.step];
    if (!step) return;
    scene.showPlaques(state.done ? [] : plaquesOf(labels, step, state));
    const h = state.done ? null : state.hover;
    scene.layer.plaques?.plaques.forEach((p) => {
      const on = p.id === `tool:${state.tool}` && includes(["sort", "least"], step.kind);
      p.setLook(on ? "on" : h?.plaque === p.id ? "hot" : "plain");
    });
  };

  const sync = (state: SessionState, snap = false) => {
    syncPlaques(state);
    syncFloor(spec, labels, scene, state, snap);
    syncRuler(scene, state, gapText(state), spec.steps[state.step]?.kind === "fill");
  };

  /** Every frame: the ruler follows a zooming window. */
  const tick = (state: SessionState) => {
    if (state.zone === "ruler" && state.busy) syncRuler(scene, state, gapText(state));
  };

  return { sync, tick };
}

export type View = ReturnType<typeof createView>;
