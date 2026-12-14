import { createTweener } from "../engine";
import type { GameContext, GameModule, IsoStage, StagePointer } from "../engine";
import { createActions } from "./actions";
import { bestPlan } from "./choose";
import { createController } from "./controller";
import { createFlow } from "./flow";
import { createFramer } from "./frame";
import { createInput } from "./input";
import { shapeOf, TALL, type Shape } from "./layout";
import { stationsOf } from "./rules";
import { buildScene } from "./scene";
import { measure } from "./sprites";
import { createState, type SessionState } from "./state";
import { createTravel } from "./travel";
import type { Labels, Spec } from "./types";

/** The canvas shape; a tall canvas stays tall a little past the line, so a resize hovering on it does not rebuild over and over. */
const shapeNow = (stage: IsoStage, was: Shape | null = null) => {
  const { clientWidth: w, clientHeight: h } = stage.canvas;
  return w > 0 && h > 0 ? shapeOf(w, h, TALL + (was && was !== "wide" ? 0.05 : 0)) : (was ?? "wide");
};

interface Session {
  dispose: () => void;
  onPointer: (p: StagePointer) => void;
  onKey: (key: string) => boolean;
}

/** One build of the village (for one canvas shape) playing the shared session state. */
function startSession({ stage, level, labels, emit }: GameContext<Spec, Labels>, state: SessionState, shape: Shape): Session {
  const spec = level.spec;
  const life = { alive: true };
  const stations = stationsOf(spec);
  const plan = bestPlan(spec, stations, labels, shape, measure);
  const tween = createTweener(stage);
  const scene = buildScene(stage, spec, labels, plan);
  const flow = createFlow({ stage, tween, spec, labels, stations, scene, state, emit, alive: () => life.alive });
  const travel = createTravel(flow);
  const actions = createActions(flow, travel);
  const ctl = createController(flow, actions);
  const input = createInput(stage, flow, ctl, actions);
  const framer = createFramer(stage, plan.box);
  framer.fit();
  flow.changed();

  const stopTick = stage.onFrame((dt, elapsed) => {
    framer.fit();
    scene.tick(dt, elapsed);
    flow.tick(dt);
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
export const saguGame: GameModule<Spec, Labels> = (game) => {
  const { stage, level } = game;
  const state = createState(level.spec);
  const held = { shape: shapeNow(stage), session: null as Session | null };
  held.session = startSession(game, state, held.shape);
  const stopWatch = stage.onFrame(() => {
    const shape = shapeNow(stage, held.shape);
    if (shape === held.shape || state.moving > 0 || state.done) return;
    held.session?.dispose();
    stage.clearRoot();
    state.hover = null;
    held.shape = shape;
    held.session = startSession(game, state, shape);
  });

  return {
    dispose: () => {
      stopWatch();
      held.session?.dispose();
    },
    onPointer: (p) => held.session?.onPointer(p),
    onKey: (k) => held.session?.onKey(k) ?? false,
  };
};
