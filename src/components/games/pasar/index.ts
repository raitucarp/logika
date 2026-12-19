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
import type { Labels, Spec } from "./types";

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
export const pasarGame: GameModule<Spec, Labels> = ({ stage, level, labels, emit }) => {
  const { spec } = level;
  const life = { isAlive: true };
  const alive = () => life.isAlive;
  const tween = createTweener(stage);
  const scene = buildScene(stage, spec, labels);
  const state = createState(spec);
  const view = createView(spec, labels, scene);
  const refresh = () => view.sync(state);
  const flow = createFlow({ stage, tween, spec, labels, scene, state, emit, refresh, alive });
  const controller = createController({ stage, spec, labels, state, view, emit, flow });
  const input = createInput(stage, spec, state, controller);

  refresh();
  // Portrait phones get their own layout; turning the canvas re-arranges and re-frames the market.
  const layout = createLayout(scene, refresh);
  const framer = createFramer(stage, (kind) => {
    layout.arrange(kind);
    return scene.frameBox(kind !== "wide");
  });
  framer.fit();
  controller.hud();
  flow.intro();

  // Stalls float in one after another when the level opens.
  [...scene.stalls.values()].forEach(({ group }, index) => {
    group.scale.setScalar(0.01);
    void tween.wait(index * 0.1).then(() => tween.to(group.scale, { x: 1, y: 1, z: 1 }, 0.45, EASE.outBack));
  });

  const stopTick = stage.onFrame((deltaSeconds, elapsed) => {
    framer.fit();
    scene.tick(deltaSeconds, elapsed);
    if (state.time === null || state.isDone) return;
    const before = floor(state.time);
    state.time = Math.max(0, state.time - deltaSeconds);
    if (floor(state.time) !== before) controller.hud();
    if (state.time <= 0) void flow.lose(labels.loseTime, 0.6);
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
