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
import type { Labels, Specification } from "./types";
import type * as THREE from "three";
import type { Tile } from "./board-tiles";

interface PopUpCropInput {
  group: THREE.Group;
  at: Tile;
}

/**
 * "Subak Dua Mata Air": place springs on terraced rice fields so every plot
 * gets exactly the water its set condition asks for (∪, ∩, ∖, disjoint,
 * ⋃ and ⋂ of a family), then release the water and harvest.
 */
export const subakGame: GameModule<Specification, Labels> = ({ stage, level, labels, emit }) => {
  const { specification } = level;
  const life = { isAlive: true };
  const tween = createTweener(stage);
  const scene = buildScene(stage.root, specification, labels, stage.palette);
  const state = createState(specification);
  const view = createView(stage, specification, scene);
  const isGameAlive = () => life.isAlive;
  const flow = createFlow({ stage, tween, specification, labels, scene, state, emit, alive: isGameAlive });
  const controller = createController({ specification, labels, state, view, flow, emit });
  const input = createInput(stage, specification, state, scene, controller);

  view.synchronize(state);
  view.snap();
  const layout = createLayout(specification, scene);
  const arrangeScene = (isWide: boolean, text: number) => {
    const box = layout.apply(isWide, text);
    view.synchronize(state);
    return box;
  };
  const framer = createFramer(stage, arrangeScene);
  framer.fit();
  const advanceFrame = (deltaSeconds: number, elapsed: number) => {
    framer.fit();
    view.tick(deltaSeconds, elapsed, state);
  };
  const stopTick = stage.onFrame(advanceFrame);
  controller.hud();
  const popUpCrop = ({ group, at }: PopUpCropInput) => {
    group.scale.setScalar(0.01);
    const delay = (at[0] + at[1]) * 0.05;
    const growCrop = () => tween.to(group.scale, { x: 1, y: 1, z: 1 }, 0.45, EASE.outBack);
    void tween.wait(delay).then(growCrop);
  };

  // Crops sprout one after another when the level opens.
  scene.crops.forEach(popUpCrop);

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
