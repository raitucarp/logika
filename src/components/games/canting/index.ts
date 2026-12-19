import { createTweener } from "../engine";
import type { GameModule, IsoStage } from "../engine";
import { createController } from "./controller";
import { createFlow } from "./flow";
import { createFramer } from "./frame";
import { createInput } from "./input";
import { shapeOf, TALL_ASPECT, type Shape } from "./look";
import { planFor } from "./plan";
import { buildScene, type Scene } from "./scene";
import { createState } from "./state";
import { syncHover } from "./view";
import type { Labels, Spec } from "./types";

/** The canvas shape; a tall canvas stays tall a little past the line, so a resize hovering on it does not rebuild over and over. */
const shapeNow = ({ canvas }: IsoStage, was: Shape | null = null) => {
  const { clientWidth: w, clientHeight: h } = canvas;
  return w > 0 && h > 0 ? shapeOf(w, h, TALL_ASPECT + (was && was !== "wide" ? 0.05 : 0)) : (was ?? "wide");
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
export const cantingGame: GameModule<Spec, Labels> = ({ stage, level, labels, emit }) => {
  const { spec } = level;
  const state = createState(spec);
  const life = { isAlive: true };
  const tween = createTweener(stage);
  const framer = createFramer(stage);
  const held: CantingGameHeld = { shape: shapeNow(stage), scene: null };

  const build = (isJump: boolean) => {
    stage.clearRoot();
    const plan = planFor(spec, labels, state, held.shape);
    const builtScene = buildScene(stage, spec, labels, plan, tween);
    held.scene = builtScene;
    framer.aim(plan.box, isJump);
    return builtScene;
  };
  const scene = () => held.scene ?? build(true);

  const flow = createFlow({ stage, tween, spec, labels, state, emit, scene, rebuild: () => build(false), alive: () => life.isAlive });
  const controller = createController(spec, labels, state, flow);
  const input = createInput(stage, spec, state, controller, () => syncHover(scene(), spec, state), (text) => flow.toast(text, "info"));

  flow.enter();
  build(true);
  flow.changed(false);

  const stopTick = stage.onFrame((deltaSeconds, elapsed) => {
    const shape = shapeNow(stage, held.shape);
    if (shape !== held.shape && !state.isBusy) {
      Object.assign(held, { shape });
      state.hover = null;
      build(true);
      flow.changed(false);
    }
    framer.fit(deltaSeconds);
    const s = scene();
    s.tick(deltaSeconds, elapsed);
    if (controller.ready()) s.panel.pulse("celup", elapsed);
    else s.panel.highlight(state.hover?.kind === "button" ? (state.hover.id ?? null) : null);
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
