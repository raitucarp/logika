import { floor } from "lodash-es";
import { createTweener } from "../engine";
import type { GameModule } from "../engine";
import { createArgue } from "./argue";
import { createController } from "./controller";
import { createCourier } from "./courier";
import { createFramer, type Bounds } from "./frame";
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
  const { spec } = level;
  const life = { isAlive: true };
  const tween = createTweener(stage);
  const isPortrait = stage.canvas.clientWidth / Math.max(1, stage.canvas.clientHeight) < 1.1;
  const scene = buildScene(stage, spec, labels, isPortrait);
  const state = createState(spec);
  const context: Ctx = { stage, tween, spec, labels, scene, state, emit, alive: () => life.isAlive };
  const out = createOutcome(context);
  const tasks = createTasks(context, out);
  const courier = createCourier(context, out, tasks);
  const argue = createArgue(context, out, tasks);
  const controller = createController({ ctx: context, out, tasks, courier, argue });
  const input = createInput(stage, scene, state, tasks, controller);

  tasks.start(0);
  // Turning the phone re-lays the pendapa out (and resizes its text); each layout is framed once.
  const boxes = new Map<boolean, Bounds>();
  const framer = createFramer(stage, (isTall) => {
    if (isTall !== scene.spots.isPortrait) {
      scene.relayout(isTall);
      tasks.placeTiles();
      tasks.refresh();
      controller.placeMarker();
    }
    const box = boxes.get(isTall) ?? scene.frameBounds();
    boxes.set(isTall, box);
    return box;
  }, scene.finestText);
  framer.fit();

  const stopTick = stage.onFrame((deltaSeconds, elapsed) => {
    framer.fit();
    scene.tick(deltaSeconds, elapsed);
    if (state.isDone) return;
    const before = floor(state.elapsed);
    state.elapsed += deltaSeconds;
    if (floor(state.elapsed) !== before) out.hud();
    if (state.elapsed >= spec.seconds) out.lose(labels.loseTime);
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
