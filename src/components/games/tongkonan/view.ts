import { includes } from "lodash-es";
import { match } from "ts-pattern";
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
  const { showPlaques, layer } = scene;
  const { steps } = spec;
  const gapText = ({ gap }: SessionState) => (gap.kind === "root2" ? labels.root2 : shownFrac(`${gap.at.p}/${gap.at.q}`));

  const syncPlaques = (state: SessionState) => {
    const step = steps[state.step];
    if (!step) return;
    showPlaques(state.isDone ? [] : plaquesOf(labels, step, state));
    const target = state.isDone ? null : state.hover;
    layer.plaques?.plaques.forEach(({ id, setLook }) => {
      const isOn = id === `tool:${state.tool}` && includes(["sort", "least"], step.kind);
      setLook(match(isOn)
        .when(() => isOn, () => "on" as const)
        .when(() => target?.plaque === id, () => "hot" as const)
        .otherwise(() => "plain" as const));
    });
  };

  const sync = (state: SessionState, shouldSnap = false) => {
    syncPlaques(state);
    syncFloor(spec, labels, scene, state, shouldSnap);
    syncRuler(scene, state, gapText(state), steps[state.step]?.kind === "fill");
  };

  /** Every frame: the ruler follows a zooming window. */
  const tick = (state: SessionState) => {
    if (state.zone === "ruler" && state.isBusy) syncRuler(scene, state, gapText(state));
  };

  return { sync, tick };
}

export type View = ReturnType<typeof createView>;
