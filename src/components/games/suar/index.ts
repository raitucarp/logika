import { match } from "ts-pattern";
import { createTweener } from "../engine";
import type { GameContext, GameModule, IsometricStage, StagePointer } from "../engine";
import { createController } from "./controller";
import { createEdit } from "./edit";
import { createFleet } from "./fleet";
import { createFlow } from "./flow";
import { createFramer } from "./frame";
import { createInput } from "./input";
import { shapeOf, TALL_ASPECT, type Shape } from "./layout";
import { nightFall } from "./night";
import { bestPlan } from "./plan";
import { buildScene } from "./scene";
import { measure } from "./sprites";
import { pairsOf } from "./signal-table";
import { createState, type SessionState } from "./state";
import { domainText, fill } from "./text";
import { createWatch } from "./watch";
import type { Labels, Specification } from "./types";
import { constant } from "lodash-es";

/** The canvas shape; a tall canvas stays tall a little past the line, so a resize hovering on it does not rebuild over and over. */
const shapeNow = ({ canvas }: IsometricStage, was: Shape | null = null) => {
  const { clientWidth: width, clientHeight: height } = canvas;
  return width > 0 && height > 0
    ? shapeOf(width, height, TALL_ASPECT + (was && was !== "wide" ? 0.05 : 0))
    : (was ?? "wide");
};

interface Session {
  readonly dispose: () => void;
  readonly onPointer: (pointer: StagePointer) => void;
  readonly onKey: (key: string) => boolean;
}

/** One build of the night (for one canvas shape) playing the shared session state; `fresh` is false after a rebuild. */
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
  const scene = buildScene(stage, plan, specification, labels, state);
  const isSessionAlive = () => life.isAlive;
  const flow = createFlow({ stage, tween, specification, labels, scene, state, emit, alive: isSessionAlive });
  const edit = createEdit(flow);
  const watch = createWatch(flow);
  const fleet = createFleet(flow, watch);
  const controller = createController(flow, edit, watch);
  const input = createInput(stage, flow, controller, edit, watch);
  const framer = createFramer(stage, plan.box);
  framer.fit();
  const otherwiseIntro = () =>
    fill(labels.watchIntro, { list: domainText(specification, labels, pairsOf(flow.truth)) });
  const intro = match(state)
    .when(constant(state.phase === "edit"), constant(labels.editIntro))
    .when(constant(specification.rule), constant(labels.ruleIntro))
    .otherwise(otherwiseIntro);
  if (isFresh) flow.toast(intro, "info");
  flow.changed();
  const advanceNight = (deltaSeconds: number, elapsed: number) => {
    framer.fit();
    fleet.advance(deltaSeconds);
    flow.view.frame();
    scene.tick(deltaSeconds, elapsed);
  };

  const stopTick = stage.onFrame(advanceNight);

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

interface SuarGameHeld {
  shape: Shape;
  session: Session | null;
}

/**
 * "Mercusuar Sandi Belitung": a night-watch signalling game at the old
 * lighthouse of Pulau Lengkuas. Boats come up the channels between the
 * granite boulders and flash a signal; from the lamp room the player
 * answers each with the reply the code book gives, or keeps the lamp dark
 * where the book has no entry (an undefined value). A wrong or invented
 * reply puts a boat on the rocks. Between nights the book is edited: two
 * replies for one signal are forbidden (not a partial function), some
 * nights the book must be total, and Koh Ahong asks the reverse question.
 *
 * When the canvas changes shape the night is laid out afresh around the
 * same session state: the book, the boats and the log stay.
 */
export const suarGame: GameModule<Specification, Labels> = (game) => {
  const { stage, level } = game;
  const state = createState(level.specification);
  const restore = nightFall(stage);
  const held: SuarGameHeld = { shape: shapeNow(stage), session: null };
  held.session = startSession(game, state, held.shape, true);
  const rebuildForShape = () => {
    const shape = shapeNow(stage, held.shape);
    if (shape === held.shape || state.isDone) return;
    held.session?.dispose();
    stage.clearRoot();
    state.hover = null;
    held.shape = shape;
    held.session = startSession(game, state, shape, false);
  };
  const stopWatch = stage.onFrame(rebuildForShape);

  return {
    dispose: () => {
      stopWatch();
      held.session?.dispose();
      restore();
    },
    onPointer: (pointer) => held.session?.onPointer(pointer),
    onKey: (key) => held.session?.onKey(key) ?? false,
  };
};
