import { createTweener, EASE } from "../engine";
import type { GameModule } from "../engine";
import { buildScene } from "./scene";
import { createState } from "./state";
import { createView } from "./view";
import { createFlow } from "./flow";
import { createController } from "./controller";
import { createInput } from "./input";
import { createFramer } from "./frame";
import { createLayout } from "./layout";
import type { Labels, Spec } from "./types";

/**
 * "Subak Dua Mata Air": place springs on terraced rice fields so every plot
 * gets exactly the water its set condition asks for (∪, ∩, ∖, disjoint,
 * ⋃ and ⋂ of a family), then release the water and harvest.
 */
export const subakGame: GameModule<Spec, Labels> = ({ stage, level, labels, emit }) => {
  const { spec } = level;
  const life = { isAlive: true };
  const tween = createTweener(stage);
  const scene = buildScene(stage.root, spec, labels, stage.palette);
  const state = createState(spec);
  const view = createView(stage, spec, scene);
  const flow = createFlow({ stage, tween, spec, labels, scene, state, emit, alive: () => life.isAlive });
  const controller = createController({ spec, labels, state, view, flow, emit });
  const input = createInput(stage, spec, state, scene, controller);

  view.sync(state);
  view.snap();
  const layout = createLayout(spec, scene);
  const framer = createFramer(stage, (isWide, text) => {
    const box = layout.apply(isWide, text);
    view.sync(state);
    return box;
  });
  framer.fit();
  const stopTick = stage.onFrame((deltaSeconds, elapsed) => {
    framer.fit();
    view.tick(deltaSeconds, elapsed, state);
  });
  controller.hud();

  // Crops sprout one after another when the level opens.
  scene.crops.forEach(({ group, at }) => {
    group.scale.setScalar(0.01);
    const delay = (at[0] + at[1]) * 0.05;
    void tween.wait(delay).then(() => tween.to(group.scale, { x: 1, y: 1, z: 1 }, 0.45, EASE.outBack));
  });

  return {
    dispose: () => {
      life.isAlive = false;
      stopTick();
      flow.dispose();
      tween.dispose();
    },
    onPointer: input.onPointer,
    onKey: input.onKey,
  };
};
