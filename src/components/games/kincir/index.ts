import { floor } from "lodash-es";
import { createTweener } from "../engine";
import type { GameContext, GameModule, IsometricStage, StagePointer } from "../engine";
import { createBuild } from "./build";
import { createController } from "./controller";
import { createFlow } from "./flow";
import { createFramer } from "./frame";
import { createInput } from "./input";
import { shapeOf, TALL_ASPECT, type Shape } from "./layout";
import { bestPlan } from "./plan";
import { createProbe } from "./probe";
import { buildScene } from "./scene";
import { measure } from "./sprites";
import { createState, type SessionState } from "./state";
import type { Labels, Specification } from "./types";

/** The canvas shape; a tall canvas stays tall a little past the line, so a resize hovering on it does not rebuild over and over. */
const shapeNow = ({ canvas }: IsometricStage, was: Shape | null = null) => {
  const { clientWidth: width, clientHeight: height } = canvas;
  return width > 0 && height > 0
    ? shapeOf(width, height, TALL_ASPECT + (was && was !== "wide" ? 0.05 : 0))
    : (was ?? "wide");
};

interface Session {
  readonly dispose: () => void;
  readonly busy: () => boolean;
  readonly onPointer: (pointer: StagePointer) => void;
  readonly onKey: (key: string) => boolean;
}

/** One build of the mill (for one canvas shape) playing the shared session state; `fresh` is false after a rebuild. */
function startSession(
  { stage, level, labels, emit }: GameContext<Specification, Labels>,
  state: SessionState,
  shape: Shape,
  isFresh: boolean
): Session {
  const { specification } = level;
  const life = { isAlive: true };
  const plan = bestPlan(specification, labels, shape, measure);
  const tween = createTweener(stage);
  const scene = buildScene(stage, plan, labels, tween);
  const isSessionAlive = () => life.isAlive;
  const flow = createFlow({ stage, tween, specification, labels, scene, state, emit, alive: isSessionAlive });
  const build = createBuild(flow);
  const probe = createProbe(flow);
  const controller = createController(flow, build, probe);
  const input = createInput(stage, flow, controller, build, probe);
  const framer = createFramer(stage, plan.box);
  framer.fit();
  if (isFresh) flow.openRound(0);
  else flow.resume();
  const advanceSessionFrame = (deltaSeconds: number, elapsed: number) => {
    framer.fit();
    scene.tick(deltaSeconds, elapsed);
    if (state.time === null || state.isDone) return;
    const before = floor(state.time);
    state.time = Math.max(0, state.time - deltaSeconds);
    if (floor(state.time) !== before) flow.changed();
    if (state.time <= 0) flow.lose(labels.loseTime);
  };

  const stopTick = stage.onFrame(advanceSessionFrame);

  return {
    dispose: () => {
      life.isAlive = false;
      stopTick();
      tween.dispose();
    },
    busy: () => state.isBusy || state.isDone,
    onPointer: input.onPointer,
    onKey: input.onKey,
  };
}

interface KincirGameHeld {
  shape: Shape;
  session: Session | null;
}

/**
 * "Kincir Satu Jawaban": a machine-building and rule-finding puzzle in a
 * rice mill on the Martapura by the Lok Baintan floating market. Jukung
 * bring sacks of padi (arguments); the player lays talang from every bin on
 * the loft to a bakul (its value) to fill Acil Galuh's order cards, refuses
 * cards no function can fulfil, tests sealed mills to find their rule, and
 * tells whether two differently geared mills are one function. A sack with
 * no chute or two chutes jams the wheel: a function gives every argument
 * exactly one value.
 *
 * When the canvas changes shape the mill is laid out afresh around the same
 * session state: the chutes laid and the sacks tested stay.
 */
export const kincirGame: GameModule<Specification, Labels> = (game) => {
  const { stage, level } = game;
  const state = createState(level.specification);
  const held: KincirGameHeld = { shape: shapeNow(stage), session: null };
  held.session = startSession(game, state, held.shape, true);
  const rebuildOnShapeChange = () => {
    const shape = shapeNow(stage, held.shape);
    if (shape === held.shape || held.session?.busy()) return;
    held.session?.dispose();
    stage.clearRoot();
    state.hover = null;
    held.shape = shape;
    held.session = startSession(game, state, shape, false);
  };
  const stopWatch = stage.onFrame(rebuildOnShapeChange);

  return {
    dispose: () => {
      stopWatch();
      held.session?.dispose();
    },
    onPointer: (pointer) => held.session?.onPointer(pointer),
    onKey: (key) => held.session?.onKey(key) ?? false,
  };
};
