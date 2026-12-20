import { createTweener } from "../engine";
import type { GameModule, IsometricStage } from "../engine";
import { createController } from "./controller";
import { createFlow } from "./flow";
import { createFramer } from "./frame";
import { createInput } from "./input";
import { shapeOf, TALL_ASPECT, type Shape } from "./look";
import { planFor } from "./plan";
import { buildScene, type Scene } from "./scene";
import { createState } from "./state";
import { synchronizeHover } from "./view";
import type { Labels, Specification } from "./types";

/** The canvas shape; a tall canvas stays tall a little past the line, so a resize hovering on it does not rebuild over and over. */
const shapeNow = ({ canvas }: IsometricStage, was: Shape | null = null) => {
  const { clientWidth: width, clientHeight: height } = canvas;
  return width > 0 && height > 0
    ? shapeOf(width, height, TALL_ASPECT + (was && was !== "wide" ? 0.05 : 0))
    : (was ?? "wide");
};

interface CantingGameHeld {
  shape: Shape;
  scene: Scene | null;
}

/**
 * "Canting Satu Titik": a logic-painting puzzle in a batik tulis workshop
 * in Pekalongan. Each cloth on the gawangan is a grid (columns: the daerah
 * asal, rows: the daerah kawan) and every wax dot records a pair ⟨x, y⟩.
 * With limited wax and few lifts of the canting, the player paints the
 * graph of a function that meets the clues at the edge and on the papan
 * (row counts, values, images f[C], the range, a restriction f↾C), then
 * dyes it. Between cloths, Babah Liong's cloths are inspected column by
 * column (one dot each, the proposition), a cloth is cut down to f↾C, the
 * rows of f[C] are marked, and a twin gawangan shows that the graph forgets
 * the codomain. When the step or the canvas shape changes, the workshop is
 * laid out afresh around the same session state.
 */
export const cantingGame: GameModule<Specification, Labels> = ({ stage, level, labels, emit }) => {
  const { specification } = level;
  const state = createState(specification);
  const life = { isAlive: true };
  const tween = createTweener(stage);
  const framer = createFramer(stage);
  const held: CantingGameHeld = { shape: shapeNow(stage), scene: null };

  const build = (isJump: boolean) => {
    stage.clearRoot();
    const plan = planFor(specification, labels, state, held.shape);
    const builtScene = buildScene(stage, specification, labels, plan, tween);
    held.scene = builtScene;
    framer.aim(plan.box, isJump);
    return builtScene;
  };
  const scene = () => held.scene ?? build(true);
  const rebuildScene = () => build(false);
  const isSessionAlive = () => life.isAlive;

  const flow = createFlow({
    stage,
    tween,
    specification,
    labels,
    state,
    emit,
    scene,
    rebuild: rebuildScene,
    alive: isSessionAlive,
  });
  const controller = createController(specification, labels, state, flow);
  const refreshHover = () => synchronizeHover(scene(), specification, state);
  const showNeutralToast = (text: string) => flow.toast(text, "info");
  const input = createInput(stage, specification, state, controller, refreshHover, showNeutralToast);

  flow.enter();
  build(true);
  flow.changed(false);
  const updateFrame = (deltaSeconds: number, elapsed: number) => {
    const shape = shapeNow(stage, held.shape);
    if (shape !== held.shape && !state.isBusy) {
      Object.assign(held, { shape });
      state.hover = null;
      build(true);
      flow.changed(false);
    }
    framer.fit(deltaSeconds);
    const currentScene = scene();
    currentScene.tick(deltaSeconds, elapsed);
    if (controller.ready()) currentScene.panel.pulse("celup", elapsed);
    else currentScene.panel.highlight(state.hover?.kind === "button" ? (state.hover.id ?? null) : null);
  };

  const stopTick = stage.onFrame(updateFrame);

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
