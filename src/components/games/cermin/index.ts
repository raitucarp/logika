import { createTweener, EASE } from "../engine";
import type { GameModule } from "../engine";
import { createFlow } from "./check";
import { createController } from "./controller";
import { createFramer } from "./frame";
import { createInput } from "./input";
import { createLayout } from "./layout";
import { buildScene } from "./scene";
import { createState } from "./state";
import { createView } from "./view";
import type { Labels, Spec } from "./types";

/**
 * "Pusaran Cermin Russell": a logic-constraint puzzle in a hall of mirror
 * cabinets. Each cabinet must hold exactly the things its rule describes,
 * {x | φ(x)}; cabinets may hold cabinets and even themselves. Pull and cut
 * catalogue cords, light the lamp to check, declare impossible the cabinet
 * whose rule contradicts itself (Russell's R), and rescue the filter
 * {x ∈ A | x ∉ x} by carrying it out of hall A.
 */
export const cerminGame: GameModule<Spec, Labels> = ({ stage, level, labels, emit }) => {
  const { spec } = level;
  const life = { isAlive: true };
  const tween = createTweener(stage);
  const scene = buildScene(stage.root, spec, labels, stage.palette);
  const state = createState(spec);
  const view = createView(spec, labels, scene);
  const refresh = () => view.sync(state);
  const flow = createFlow({ stage, tween, spec, labels, scene, state, emit, refresh, alive: () => life.isAlive });
  const controller = createController({ spec, labels, state, scene, view, tween, emit, flow });
  const input = createInput(stage, spec, state, controller);

  refresh();
  // Portrait phones get their own layout (plates in a table above the hall); resizing re-lays and re-frames it.
  const layout = createLayout(stage, spec, labels, scene);
  const framer = createFramer(stage, (width, height) => {
    layout.arrange(width, height);
    scene.cords.invalidate();
    refresh();
  });
  framer.fit();
  controller.hud();
  const stopTick = stage.onFrame((_, elapsed) => {
    framer.fit();
    scene.tick(elapsed);
  });

  // Cabinets rise from the floor one after another when the level opens.
  [...scene.cabinets.values()].forEach(({ group }, index) => {
    group.scale.set(1, 0.01, 1);
    void tween.wait(index * 0.08).then(() => tween.to(group.scale, { y: 1 }, 0.45, EASE.outBack));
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
