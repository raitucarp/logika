import { floor } from "lodash-es";
import { createTweener, EASE } from "../engine";
import type { GameModule, IsoStage } from "../engine";
import { createController } from "./controller";
import { createFlow } from "./flow";
import { createFramer } from "./frame";
import { createInput } from "./input";
import { buildScene } from "./scene";
import { createState } from "./state";
import { createView } from "./view";
import type { Labels, Spec } from "./types";

/** In-world text grows on portrait phones, where the market is fitted to the narrow width. */
const textScale = (stage: IsoStage) => {
  const rect = stage.canvas.getBoundingClientRect();
  return rect.width > 0 && rect.height > 0 && rect.width / rect.height < 1.1 ? 1.3 : 1;
};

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
  const spec = level.spec;
  const life = { alive: true };
  const alive = () => life.alive;
  const tween = createTweener(stage);
  const scene = buildScene(stage, spec, labels, textScale(stage));
  const state = createState(spec);
  const view = createView(spec, labels, scene);
  const refresh = () => view.sync(state);
  const flow = createFlow({ stage, tween, spec, labels, scene, state, emit, refresh, alive });
  const ctl = createController({ stage, spec, labels, state, view, emit, flow });
  const input = createInput(stage, spec, state, ctl);

  refresh();
  const framer = createFramer(stage, scene.frameBox());
  framer.fit();
  ctl.hud();
  flow.intro();

  // Stalls float in one after another when the level opens.
  [...scene.stalls.values()].forEach((s, i) => {
    s.group.scale.setScalar(0.01);
    void tween.wait(i * 0.1).then(() => tween.to(s.group.scale, { x: 1, y: 1, z: 1 }, 0.45, EASE.outBack));
  });

  const stopTick = stage.onFrame((dt, elapsed) => {
    framer.fit();
    scene.tick(dt, elapsed);
    if (state.time === null || state.done) return;
    const before = floor(state.time);
    state.time = Math.max(0, state.time - dt);
    if (floor(state.time) !== before) ctl.hud();
    if (state.time <= 0) void flow.lose(labels.loseTime, 0.6);
  });

  return {
    dispose: () => {
      life.alive = false;
      stopTick();
      tween.dispose();
    },
    onPointer: input.onPointer,
    onKey: input.onKey,
  };
};
