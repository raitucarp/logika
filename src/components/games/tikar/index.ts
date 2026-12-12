import { floor } from "lodash-es";
import { createTweener } from "../engine";
import type { GameModule } from "../engine";
import { createController } from "./controller";
import { createFlow } from "./flow";
import { createFramer } from "./frame";
import { createInput } from "./input";
import { buildScene } from "./scene";
import { createState, timeLeft } from "./state";
import type { Labels, Spec } from "./types";

/**
 * "Tikar Anyaman Relasi": a weaving and dyeing puzzle on a village loom.
 * Weft rows are the first element of a pair, warp columns the second, so
 * every crossing is a pair ⟨x, y⟩ of A² and every mat is a relation R ⊆ A².
 * Customers order mats by rule (in words or as a set): the player dyes
 * crossings with limited dye, uses row, column and pattern stamps (Id, <, >,
 * A²) to build unions such as ≤ = < ∪ Id, delivers the mat for inspection
 * (failed inspections and the market's closing time end the level), and
 * later reads old mats back into rules.
 */
export const tikarGame: GameModule<Spec, Labels> = ({ stage, level, labels, emit }) => {
  const spec = level.spec;
  const life = { alive: true };
  const tween = createTweener(stage);
  const scene = buildScene(stage, spec, labels, tween);
  const state = createState(spec);
  const ctl = createController({ spec, labels, state, scene, tween, flow: () => flow });
  const flow = createFlow({ stage, tween, spec, labels, scene, state, emit, refresh: ctl.refresh, alive: () => life.alive });
  const input = createInput(stage, spec, state, scene, ctl, flow);
  const framer = createFramer(stage, scene.box);

  const stopTick = stage.onFrame((dt, elapsed) => {
    framer.fit();
    scene.board.tick(elapsed);
    scene.loom.shuttle.position.y = 0.28 + Math.sin(elapsed * 3) * 0.03;
    if (state.done) return;
    const before = floor(timeLeft(spec, state));
    state.elapsed += dt;
    if (floor(timeLeft(spec, state)) !== before) flow.hud();
    if (timeLeft(spec, state) <= 0) flow.lose(labels.loseTime);
  });
  framer.fit();
  flow.openOrder(0);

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
