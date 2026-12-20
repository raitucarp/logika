import { createTweener } from "../engine";
import type { GameModule } from "../engine";
import { createFlow } from "./flow";
import { createInput } from "./input";
import { createLayout } from "./layout";
import { createPlay } from "./play";
import { buildScene } from "./scene";
import { createState } from "./state";
import { createView } from "./view";
import type { Labels, Specification } from "./types";
import type { Plan } from "./plan";

/**
 * "Racikan Teh Kerinci": a slope-aiming puzzle in the tea gardens of Kayu
 * Aro on Gunung Kerinci. The garden is a lattice of bushes ⟨daun, air⟩; the
 * row of water 0 is a ravine. From the factory at the origin a tea trolley
 * runs on straight rails, and every bush on one rail's line has the same
 * strength: ⟨a, b⟩ ∽ ⟨c, d⟩ iff a × d = b × c, so a rail IS a rational
 * number. Depati Ali orders strengths (plain blends, sums [ad + bc, bd],
 * products [ac, bd], ranges by the order, whole numbers [n, 1]); the player
 * aims, lays as few new rails as possible and sends the trolley to a ripe
 * bush. Nek Saniah checks each bush by products. Stars come from wrong
 * bushes and from new rails beyond the fewest.
 */
export const tehGame: GameModule<Specification, Labels> = ({ stage, level, labels, emit }) => {
  const { specification } = level;
  const life = { isAlive: true };
  const alive = () => life.isAlive;
  const tween = createTweener(stage);
  const scene = buildScene(stage, specification, labels);
  const state = createState(specification);
  const view = createView(specification, labels, scene);
  const refresh = () => view.synchronize(state);
  const flow = createFlow({ stage, tween, specification, labels, scene, state, emit, refresh, alive });
  const play = createPlay(specification, labels, state, flow, scene, tween);
  const input = createInput(stage, specification, state, scene, play);
  const applyPlan = (plan: Plan) => {
    scene.place(plan);
    refresh();
  };
  const layout = createLayout(stage, specification, labels, applyPlan);

  layout.fit();
  void flow.openOrder(0);
  const advanceFrame = (deltaSeconds: number, elapsed: number) => {
    layout.fit();
    scene.tick(deltaSeconds, elapsed);
    view.tick(state, elapsed);
  };

  const stopTick = stage.onFrame(advanceFrame);

  return {
    dispose: () => {
      life.isAlive = false;
      stopTick();
      tween.dispose();
    },
    onPointer: input.onPointer,
    onKey: input.onKey,
  };
};
