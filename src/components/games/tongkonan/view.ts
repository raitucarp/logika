import { constant, includes } from "lodash-es";
import { match } from "ts-pattern";
import { shownFraction } from "./fraction";
import type { Scene } from "./scene";
import type { SessionState } from "./state";
import { plaquesOf } from "./text";
import type { Labels, Specification } from "./types";
import { synchronizeFloor } from "./view-floor";
import { synchronizeRuler } from "./view-ruler";
import type { PlaqueLook } from "./plaques";

interface SynchronizePlaqueInput {
  id: string;
  setLook: (look: PlaqueLook) => void;
}

const whenOn = () => "on" as const;
const whenHovered = () => "hot" as const;
const otherwisePlain = () => "plain" as const;

/**
 * Keeps the yard in step with the session state: the zone of the step, the
 * plaques of the step (the chosen tool lit, the hovered one sunk), and the
 * pieces of the floor or the ruler.
 */
export function createView(specification: Specification, labels: Labels, scene: Scene) {
  const { showPlaques, layer } = scene;
  const { steps } = specification;
  const gapText = ({ gap }: SessionState) =>
    gap.kind === "root2" ? labels.root2 : shownFraction(`${gap.at.numerator}/${gap.at.denominator}`);

  const synchronizePlaques = (state: SessionState) => {
    const step = steps[state.step];
    if (!step) return;
    showPlaques(state.isDone ? [] : plaquesOf(labels, step, state));
    const target = state.isDone ? null : state.hover;
    const synchronizePlaque = ({ id, setLook }: SynchronizePlaqueInput) => {
      const isOn = id === `tool:${state.tool}` && includes(["sort", "least"], step.kind);
      const isPlaqueHovered = () => target?.plaque === id;
      setLook(match(isOn).when(constant(isOn), whenOn).when(isPlaqueHovered, whenHovered).otherwise(otherwisePlain));
    };
    layer.plaques?.plaques.forEach(synchronizePlaque);
  };

  const synchronize = (state: SessionState, shouldSnap = false) => {
    synchronizePlaques(state);
    synchronizeFloor(specification, labels, scene, state, shouldSnap);
    synchronizeRuler(scene, state, gapText(state), steps[state.step]?.kind === "fill");
  };

  /** Every frame: the ruler follows a zooming window. */
  const tick = (state: SessionState) => {
    if (state.zone === "ruler" && state.isBusy) synchronizeRuler(scene, state, gapText(state));
  };

  return { synchronize, tick };
}

export type View = ReturnType<typeof createView>;
