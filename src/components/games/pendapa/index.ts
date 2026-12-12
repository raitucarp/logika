import { floor } from "lodash-es";
import { createTweener } from "../engine";
import type { GameModule } from "../engine";
import { createArgue } from "./argue";
import { createController } from "./controller";
import { createCourier } from "./courier";
import { createFramer, FRAME_ROOM, screenBounds } from "./frame";
import { createInput } from "./input";
import { createOutcome, type Ctx } from "./outcome";
import { buildScene } from "./scene";
import { createState } from "./state";
import { createTasks } from "./tasks";
import type { Labels, Spec } from "./types";

/**
 * "Pendapa Tiga Keberatan": an encode–decode courier and argument puzzle in
 * a village pendapa. Two scribes file ordered messages with mirror-image
 * codes, ⟨a,b⟩ = {{a},{a,b}} and ‖a,b‖ = {{b},{a,b}}. The player packs and
 * reads boxes for them, routes unlabelled boxes to the archive that keeps
 * them, refuses the impossible chest of all memberships, and answers the
 * elders by laying name and predicate tiles before the gong — all against
 * a burning incense stick and the elders' limited trust.
 */
export const pendapaGame: GameModule<Spec, Labels> = ({ stage, level, labels, emit }) => {
  const spec = level.spec;
  const life = { alive: true };
  const tween = createTweener(stage);
  const ui = stage.canvas.clientWidth / Math.max(1, stage.canvas.clientHeight) < 1.1 ? 1.3 : 1;
  const scene = buildScene(stage, spec, labels, ui);
  const state = createState(spec);
  const ctx: Ctx = { stage, tween, spec, labels, scene, state, emit, alive: () => life.alive };
  const out = createOutcome(ctx);
  const tasks = createTasks(ctx, out);
  const courier = createCourier(ctx, out, tasks);
  const argue = createArgue(ctx, out, tasks);
  const ctl = createController({ ctx, out, tasks, courier, argue });
  const input = createInput(stage, scene, state, tasks, ctl);

  tasks.start(0);
  const framer = createFramer(stage, screenBounds(scene.framed(), FRAME_ROOM));
  framer.fit();

  const stopTick = stage.onFrame((dt, elapsed) => {
    framer.fit();
    scene.tick(dt, elapsed);
    if (state.done) return;
    const before = floor(state.elapsed);
    state.elapsed += dt;
    if (floor(state.elapsed) !== before) out.hud();
    if (state.elapsed >= spec.seconds) out.lose(labels.loseTime);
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
