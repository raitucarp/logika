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
import type { Labels, Specification } from "./types";
import type { CabinetView } from "./cabinet";

/**
 * "Pusaran Cermin Russell": a logic-constraint puzzle in a hall of mirror
 * cabinets. Each cabinet must hold exactly the things its rule describes,
 * {x | φ(x)}; cabinets may hold cabinets and even themselves. Pull and cut
 * catalogue cords, light the lamp to check, declare impossible the cabinet
 * whose rule contradicts itself (Russell's R), and rescue the filter
 * {x ∈ A | x ∉ x} by carrying it out of hall A.
 */
export const cerminGame: GameModule<Specification, Labels> = ({ stage, level, labels, emit }) => {
  const { specification } = level;
  const life = { isAlive: true };
  const tween = createTweener(stage);
  const scene = buildScene(stage.root, specification, labels, stage.palette);
  const state = createState(specification);
  const view = createView(specification, labels, scene);
  const refresh = () => view.synchronize(state);
  const isSessionAlive = () => life.isAlive;
  const flow = createFlow({ stage, tween, specification, labels, scene, state, emit, refresh, alive: isSessionAlive });
  const controller = createController({ specification, labels, state, scene, view, tween, emit, flow });
  const input = createInput(stage, specification, state, controller);

  refresh();
  // Portrait phones get their own layout (plates in a table above the hall); resizing re-lays and re-frames it.
  const layout = createLayout(stage, specification, labels, scene);
  const arrangeHall = (width: number, height: number) => {
    layout.arrange(width, height);
    scene.cords.invalidate();
    refresh();
  };
  const framer = createFramer(stage, arrangeHall);
  framer.fit();
  controller.hud();
  const updateFrame = (_: number, elapsed: number) => {
    framer.fit();
    scene.tick(elapsed);
  };
  const stopTick = stage.onFrame(updateFrame);
  const raiseCabinet = ({ group }: CabinetView, index: number) => {
    group.scale.set(1, 0.01, 1);
    const growCabinet = () => tween.to(group.scale, { y: 1 }, 0.45, EASE.outBack);
    void tween.wait(index * 0.08).then(growCabinet);
  };

  // Cabinets rise from the floor one after another when the level opens.
  [...scene.cabinets.values()].forEach(raiseCabinet);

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
