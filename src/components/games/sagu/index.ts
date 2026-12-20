import { createTweener } from "../engine";
import type { GameContext, GameModule, IsometricStage, StagePointer } from "../engine";
import { createActions } from "./actions";
import { bestPlan } from "./choose";
import { createController } from "./controller";
import { createFlow } from "./flow";
import { createFramer } from "./frame";
import { createInput } from "./input";
import { shapeOf, TALL, type Shape } from "./layout";
import { stationsOf } from "./stations";
import { buildScene } from "./scene";
import { measure } from "./sprites";
import { createState, type SessionState } from "./state";
import { createTravel } from "./travel";
import type { Labels, Specification } from "./types";

/** The canvas shape; a tall canvas stays tall a little past the line, so a resize hovering on it does not rebuild over and over. */
const shapeNow = ({ canvas }: IsometricStage, was: Shape | null = null) => {
  const { clientWidth: width, clientHeight: height } = canvas;
  return width > 0 && height > 0 ? shapeOf(width, height, TALL + (was && was !== "wide" ? 0.05 : 0)) : (was ?? "wide");
};

interface Session {
  readonly dispose: () => void;
  readonly onPointer: (pointer: StagePointer) => void;
  readonly onKey: (key: string) => boolean;
}

/** One build of the village (for one canvas shape) playing the shared session state. */
function startSession(
  { stage, level, labels, emit }: GameContext<Specification, Labels>,
  state: SessionState,
  shape: Shape
): Session {
  const { specification } = level;
  const life = { isAlive: true };
  const stations = stationsOf(specification);
  const plan = bestPlan(specification, stations, labels, shape, measure);
  const tween = createTweener(stage);
  const scene = buildScene(stage, specification, labels, plan);
  const isSessionAlive = () => life.isAlive;
  const flow = createFlow({ stage, tween, specification, labels, stations, scene, state, emit, alive: isSessionAlive });
  const travel = createTravel(flow);
  const actions = createActions(flow, travel);
  const controller = createController(flow, actions);
  const input = createInput(stage, flow, controller, actions);
  const framer = createFramer(stage, plan.box);
  framer.fit();
  flow.changed();
  const advanceVillage = (deltaSeconds: number, elapsed: number) => {
    framer.fit();
    scene.tick(deltaSeconds, elapsed);
    flow.tick(deltaSeconds);
  };

  const stopTick = stage.onFrame(advanceVillage);

  return {
    dispose: () => {
      life.isAlive = false;
      stopTick();
      tween.dispose();
    },
    onPointer: input.onPointer,
    onKey: input.onKey,
  };
}

interface SaguGameHeld {
  shape: Shape;
  session: Session | null;
}

/**
 * "Jalur Olah Sagu Sentani": a calm real-time kitchen game in a stilt
 * village on Lake Sentani. Orders written as compositions (masak ∘ peras ∘
 * tokok) arrive on Mama Ruth's board; the player lays each order's line
 * station by station (g ∘ f visits f first) and sends its batches along the
 * walkways. A station takes only its daerah asal, so a mismatched line jams
 * (the composition is not defined) and must be refused; swapped orders give
 * another dish; Mama Ruth's notes chain pairs (the graph is R_f | R_g); and
 * sealed huts known only as injektif or surjektif ask the player to predict
 * the line from its parts. Late orders, wasted batches and mistakes cost stars.
 *
 * When the canvas changes shape the village is laid out afresh around the
 * same session state, once no batch is on the walkways.
 */
export const saguGame: GameModule<Specification, Labels> = (game) => {
  const { stage, level } = game;
  const state = createState(level.specification);
  const held: SaguGameHeld = { shape: shapeNow(stage), session: null };
  held.session = startSession(game, state, held.shape);
  const rebuildForShape = () => {
    const shape = shapeNow(stage, held.shape);
    if (shape === held.shape || state.moving > 0 || state.isDone) return;
    held.session?.dispose();
    stage.clearRoot();
    state.hover = null;
    held.shape = shape;
    held.session = startSession(game, state, shape);
  };
  const stopWatch = stage.onFrame(rebuildForShape);

  return {
    dispose: () => {
      stopWatch();
      held.session?.dispose();
    },
    onPointer: (pointer) => held.session?.onPointer(pointer),
    onKey: (key) => held.session?.onKey(key) ?? false,
  };
};
