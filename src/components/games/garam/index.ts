import { createTweener } from "../engine";
import type { GameContext, GameModule, IsoStage, StagePointer } from "../engine";
import { createAsk } from "./ask";
import { createController } from "./controller";
import { createFlow } from "./flow";
import { createFramer } from "./frame";
import { createInput } from "./input";
import { shapeOf, TALL_ASPECT, type Shape } from "./layout";
import { bestPlan } from "./plan";
import { createRake } from "./rake";
import { buildScene } from "./scene";
import { measure } from "./sprites";
import { createState, type SessionState } from "./state";
import type { Labels, Spec } from "./types";

/** The canvas shape; a tall canvas stays tall a little past the line, so a resize hovering on it does not rebuild over and over. */
const shapeNow = ({ canvas }: IsoStage, was: Shape | null = null) => {
  const { clientWidth: w, clientHeight: h } = canvas;
  return w > 0 && h > 0 ? shapeOf(w, h, TALL_ASPECT + (was && was !== "wide" ? 0.05 : 0)) : (was ?? "wide");
};

interface Session {
  readonly dispose: () => void;
  readonly busy: () => boolean;
  readonly onPointer: (pointer: StagePointer) => void;
  readonly onKey: (key: string) => boolean;
}

/** One build of the field (for one canvas shape) playing the shared session state; `fresh` is false after a rebuild. */
function startSession({ stage, level, labels, emit }: GameContext<Spec, Labels>, state: SessionState, shape: Shape, isFresh: boolean): Session {
  const { spec } = level;
  const life = { isAlive: true };
  const plan = bestPlan(spec, labels, shape, measure);
  const tween = createTweener(stage);
  const scene = buildScene(stage, plan, spec, labels, measure);
  const flow = createFlow({ stage, tween, spec, labels, scene, state, emit, alive: () => life.isAlive });
  const rake = createRake(flow);
  const ask = createAsk(flow);
  const controller = createController(flow, rake, ask);
  const input = createInput(stage, flow, controller, rake, ask);
  const framer = createFramer(stage, plan.box);
  framer.fit();
  if (isFresh) flow.openRound(0);
  else flow.resume();

  const stopTick = stage.onFrame((deltaSeconds, elapsed) => {
    framer.fit();
    scene.tick(deltaSeconds, elapsed);
  });

  return {
    dispose: () => {
      life.isAlive = false;
      stopTick();
      tween.dispose();
    },
    busy: () => state.isBusy || state.isDone || state.isDrawing,
    onPointer: input.onPointer,
    onKey: input.onKey,
  };
}

interface GaramGameHeld {
  shape: Shape;
  session: Session | null;
}

/**
 * "Garu Garam Kalianget": a one-stroke path puzzle on the salt pans of
 * Kalianget, Sumenep. The field runs on without end to the right and
 * down; the player draws Pak Rasyid's raking path pan after pan, and each
 * raked pan gets Nurul's next tally number. Mas Hasan's row-by-row plan
 * walks off the edge and never reaches ⟨1, 0⟩; finishing every short
 * diagonal (or square shell) before the next one gives every pan a
 * number, and the player predicts the numbers of far pans and the pans
 * of far numbers, then lists triples and finite sequences the same way.
 *
 * When the canvas changes shape the field is laid out afresh around the
 * same session state: the path and the round in play stay.
 */
export const garamGame: GameModule<Spec, Labels> = (game) => {
  const { stage, level } = game;
  const state = createState(level.spec);
  const held: GaramGameHeld = { shape: shapeNow(stage), session: null };
  held.session = startSession(game, state, held.shape, true);
  const stopWatch = stage.onFrame(() => {
    const shape = shapeNow(stage, held.shape);
    if (shape === held.shape || held.session?.busy()) return;
    held.session?.dispose();
    stage.clearRoot();
    state.hover = null;
    held.shape = shape;
    held.session = startSession(game, state, shape, false);
  });

  return {
    dispose: () => {
      stopWatch();
      held.session?.dispose();
    },
    onPointer: (pointer) => held.session?.onPointer(pointer),
    onKey: (key) => held.session?.onKey(key) ?? false,
  };
};
