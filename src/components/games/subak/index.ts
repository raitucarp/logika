import { createTweener, EASE } from "../engine";
import type { GameModule } from "../engine";
import { boardSize } from "./rules";
import { buildScene } from "./scene";
import { createState } from "./state";
import { createView } from "./view";
import { createFlow } from "./flow";
import { createController } from "./controller";
import { createInput } from "./input";
import { createFramer } from "./frame";
import { createLayout } from "./portrait";
import type { Labels, Spec } from "./types";

/**
 * "Subak Dua Mata Air": place springs on terraced rice fields so every plot
 * gets exactly the water its set condition asks for (∪, ∩, ∖, disjoint,
 * ⋃ and ⋂ of a family), then release the water and harvest.
 */
export const subakGame: GameModule<Spec, Labels> = ({ stage, level, labels, emit }) => {
  const spec = level.spec;
  const { cols, rows } = boardSize(spec);
  const life = { alive: true };
  const tween = createTweener(stage);
  const scene = buildScene(stage.root, spec, labels, stage.palette);
  const state = createState(spec);
  const view = createView(stage, spec, scene);
  const flow = createFlow({ stage, tween, spec, labels, scene, state, emit, alive: () => life.alive });
  const ctl = createController({ spec, labels, state, view, flow, emit });
  const input = createInput(stage, spec, state, scene, ctl);

  view.sync(state);
  view.snap();
  const layout = createLayout(spec, scene);
  const landscape = { center: { x: cols / 2 - 1.35, z: (rows - 1) / 2 - 0.35 }, half: (cols + rows + 2) * 0.25 + 1 };
  const framer = createFramer(stage, landscape, (portrait) => {
    const box = layout.apply(portrait);
    view.sync(state);
    return box;
  });
  framer.fit();
  const stopTick = stage.onFrame((dt, elapsed) => {
    framer.fit();
    view.tick(dt, elapsed, state);
  });
  ctl.hud();

  // Crops sprout one after another when the level opens.
  scene.crops.forEach((c) => {
    c.group.scale.setScalar(0.01);
    const delay = (c.at[0] + c.at[1]) * 0.05;
    void tween.wait(delay).then(() => tween.to(c.group.scale, { x: 1, y: 1, z: 1 }, 0.45, EASE.outBack));
  });

  return {
    dispose: () => {
      life.alive = false;
      stopTick();
      flow.dispose();
      tween.dispose();
    },
    onPointer: input.onPointer,
    onKey: input.onKey,
  };
};
