import { createTweener } from "../engine";
import type { GameContext, GameModule, IsometricStage, StagePointer } from "../engine";
import { createAnswer } from "./answer";
import { createEdit } from "./edit";
import { createFlow } from "./flow";
import { createFramer } from "./frame";
import { createInput } from "./input";
import { shapeOf, TALL_ASPECT, type Shape } from "./layout";
import { createNotes } from "./notes";
import { bestPlan } from "./plan";
import { createRun } from "./run";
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

/** One build of the betang (for one canvas shape) playing the shared session state; `fresh` is false after a rebuild. */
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
  const scene = buildScene(stage, plan);
  const isSessionAlive = () => life.isAlive;
  const flow = createFlow({ stage, tween, specification, labels, scene, state, emit, alive: isSessionAlive });
  const answer = createAnswer(flow);
  const edit = createEdit(flow);
  const run = createRun(flow, answer);
  const notes = createNotes(flow);
  const input = createInput(stage, flow, edit, run, answer, notes);
  const framer = createFramer(stage, plan.box);
  framer.fit();
  if (isFresh) flow.openRound(0);
  else flow.resume();
  const advanceFrame = (deltaSeconds: number, elapsed: number) => {
    framer.fit();
    flow.tick();
    scene.tick(deltaSeconds, elapsed);
  };

  const stopTick = stage.onFrame(advanceFrame);

  return {
    dispose: () => {
      life.isAlive = false;
      stopTick();
      tween.dispose();
      scene.dispose();
    },
    busy: () => state.isBusy || state.isDone,
    onPointer: input.onPointer,
    onKey: input.onKey,
  };
}

interface BetangGameHeld {
  shape: Shape;
  session: Session | null;
}

/**
 * "Panggilan Bilik Betang": a step-programming puzzle in a Dayak Ngaju
 * longhouse on the Kahayan whose row of bilik runs on without end. The
 * player composes Tingang's calling program from instruction pieces (start
 * door, steps, knocks, hops across the stair, takes from ready lists) and
 * runs it; the program repeats forever and yields the roll call f(1),
 * f(2), … The rules are those of an enumeration: only invited families,
 * somebody at every turn, every invited family at some finite turn. Tambi
 * Ruhui then asks at which turn far doors are called, and Bue Itak's
 * proposed orders must be judged valid or not.
 *
 * When the canvas changes shape the betang is laid out afresh around the
 * same session state: the program and the round in play stay.
 */
export const betangGame: GameModule<Specification, Labels> = (game) => {
  const { stage, level } = game;
  const state = createState(level.specification);
  const held: BetangGameHeld = { shape: shapeNow(stage), session: null };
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
