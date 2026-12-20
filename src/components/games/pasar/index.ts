import { floor } from "lodash-es";
import { createTweener, EASE } from "../engine";
import type { GameModule } from "../engine";
import { createController } from "./controller";
import { createFlow } from "./flow";
import { createFramer } from "./frame";
import { createInput } from "./input";
import { createLayout } from "./layout";
import { buildScene } from "./scene";
import { createState } from "./state";
import { createView } from "./view";
import type { Labels, Specification } from "./types";
import type { CanvasKind } from "./frame-canvas";
import type { StallView } from "./stall";

/**
 * "Pasar Tujuh Tanda": a network-building contract puzzle on a floating
 * market. Stalls are the set A; one-way trade ribbons (loops included) are
 * the relation R ⊆ A². Merchants bring contracts that demand or forbid the
 * seven badges (reflexive, irreflexive, symmetric, anti-symmetric,
 * asymmetric, transitive, connected); the player lays ribbons from a
 * limited spool, calls the inspector, who stamps each badge and names the
 * counter-example of a failed one, and rejects the contract no relation can
 * meet.
 */
export const pasarGame: GameModule<Specification, Labels> = ({ stage, level, labels, emit }) => {
  const { specification } = level;
  const life = { isAlive: true };
  const alive = () => life.isAlive;
  const tween = createTweener(stage);
  const scene = buildScene(stage, specification, labels);
  const state = createState(specification);
  const view = createView(specification, labels, scene);
  const refresh = () => view.synchronize(state);
  const flow = createFlow({ stage, tween, specification, labels, scene, state, emit, refresh, alive });
  const controller = createController({ stage, specification, labels, state, view, emit, flow });
  const input = createInput(stage, specification, state, controller);

  refresh();
  // Portrait phones get their own layout; turning the canvas re-arranges and re-frames the market.
  const layout = createLayout(scene, refresh);
  const arrangeFrame = (kind: CanvasKind) => {
    layout.arrange(kind);
    return scene.frameBox(kind !== "wide");
  };
  const framer = createFramer(stage, arrangeFrame);
  framer.fit();
  controller.hud();
  flow.intro();
  const raiseStall = ({ group }: StallView, index: number) => {
    group.scale.setScalar(0.01);
    const growStall = () => tween.to(group.scale, { x: 1, y: 1, z: 1 }, 0.45, EASE.outBack);
    void tween.wait(index * 0.1).then(growStall);
  };

  // Stalls float in one after another when the level opens.
  [...scene.stalls.values()].forEach(raiseStall);
  const advanceMarket = (deltaSeconds: number, elapsed: number) => {
    framer.fit();
    scene.tick(deltaSeconds, elapsed);
    if (state.time === null || state.isDone) return;
    const before = floor(state.time);
    state.time = Math.max(0, state.time - deltaSeconds);
    if (floor(state.time) !== before) controller.hud();
    if (state.time <= 0) void flow.lose(labels.loseTime, 0.6);
  };

  const stopTick = stage.onFrame(advanceMarket);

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
