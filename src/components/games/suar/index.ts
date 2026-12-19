import { match } from "ts-pattern";
import { createTweener } from "../engine";
import type { GameContext, GameModule, IsoStage, StagePointer } from "../engine";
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
import { pairsOf } from "./rules";
import { createState, type SessionState } from "./state";
import { domText, fill } from "./text";
import { createWatch } from "./watch";
import type { Labels, Spec } from "./types";

/** The canvas shape; a tall canvas stays tall a little past the line, so a resize hovering on it does not rebuild over and over. */
const shapeNow = ({ canvas }: IsoStage, was: Shape | null = null) => {
  const { clientWidth: w, clientHeight: h } = canvas;
  return w > 0 && h > 0 ? shapeOf(w, h, TALL_ASPECT + (was && was !== "wide" ? 0.05 : 0)) : (was ?? "wide");
};

interface Session {
  readonly dispose: () => void;
  readonly onPointer: (pointer: StagePointer) => void;
  readonly onKey: (key: string) => boolean;
}

/** One build of the night (for one canvas shape) playing the shared session state; `fresh` is false after a rebuild. */
function startSession({ stage, level, labels, emit }: GameContext<Spec, Labels>, state: SessionState, shape: Shape, isFresh: boolean): Session {
  const { spec } = level;
  const life = { isAlive: true };
  const plan = bestPlan(spec, labels, shape, measure);
  const tween = createTweener(stage);
  const scene = buildScene(stage, plan, spec, labels, state);
  const flow = createFlow({ stage, tween, spec, labels, scene, state, emit, alive: () => life.isAlive });
  const edit = createEdit(flow);
  const watch = createWatch(flow);
  const fleet = createFleet(flow, watch);
  const controller = createController(flow, edit, watch);
  const input = createInput(stage, flow, controller, edit, watch);
  const framer = createFramer(stage, plan.box);
  framer.fit();
  const intro = match(state)
    .when(() => state.phase === "edit", () => labels.editIntro)
    .when(() => spec.rule, () => labels.ruleIntro)
    .otherwise(() => fill(labels.watchIntro, { list: domText(spec, labels, pairsOf(flow.truth)) }));
  if (isFresh) flow.toast(intro, "info");
  flow.changed();

  const stopTick = stage.onFrame((deltaSeconds, elapsed) => {
    framer.fit();
    fleet.advance(deltaSeconds);
    flow.view.frame();
    scene.tick(deltaSeconds, elapsed);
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
export const suarGame: GameModule<Spec, Labels> = (game) => {
  const { stage, level } = game;
  const state = createState(level.spec);
  const restore = nightFall(stage);
  const held: SuarGameHeld = { shape: shapeNow(stage), session: null };
  held.session = startSession(game, state, held.shape, true);
  const stopWatch = stage.onFrame(() => {
    const shape = shapeNow(stage, held.shape);
    if (shape === held.shape || state.isDone) return;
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
      restore();
    },
    onPointer: (pointer) => held.session?.onPointer(pointer),
    onKey: (key) => held.session?.onKey(key) ?? false,
  };
};
