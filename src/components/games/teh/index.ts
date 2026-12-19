import { createTweener } from "../engine";
import type { GameModule } from "../engine";
import { createFlow } from "./flow";
import { createInput } from "./input";
import { createLayout } from "./layout";
import { createPlay } from "./play";
import { buildScene } from "./scene";
import { createState } from "./state";
import { createView } from "./view";
import type { Labels, Spec } from "./types";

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
export const tehGame: GameModule<Spec, Labels> = ({ stage, level, labels, emit }) => {
  const { spec } = level;
  const life = { isAlive: true };
  const alive = () => life.isAlive;
  const tween = createTweener(stage);
  const scene = buildScene(stage, spec, labels);
  const state = createState(spec);
  const view = createView(spec, labels, scene);
  const refresh = () => view.sync(state);
  const flow = createFlow({ stage, tween, spec, labels, scene, state, emit, refresh, alive });
  const play = createPlay(spec, labels, state, flow, scene, tween);
  const input = createInput(stage, spec, state, scene, play);
  const layout = createLayout(stage, spec, labels, (plan) => {
    scene.place(plan);
    refresh();
  });

  layout.fit();
  void flow.openOrder(0);

  const stopTick = stage.onFrame((deltaSeconds, elapsed) => {
    layout.fit();
    scene.tick(deltaSeconds, elapsed);
    view.tick(state, elapsed);
  });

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
