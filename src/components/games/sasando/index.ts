import { createTweener } from "../engine";
import type { GameModule } from "../engine";
import { createBisect } from "./bisect";
import { createChoosing } from "./choose";
import { createFlow } from "./flow";
import { createInput } from "./input";
import { createLayout, dimsOf } from "./layout";
import { buildScene } from "./scene";
import { createState } from "./state";
import { createTuning } from "./tuning";
import { createView } from "./view";
import type { Labels, Spec } from "./types";

/**
 * "Setem Sasando Rote": a tuning-by-ear puzzle in a sasando maker's
 * workshop on Rote. A string's tuning is a sequence of rational pitches,
 * one per turn of the peg, drawn as beads on the strings of a frame. The
 * player finds the turn ℓ after which every two later pitches lie within
 * the tolerance ε (a Cauchy sequence), sees a flip-flopping tuning that
 * never settles, builds √2 digit by digit as Stevin did, pairs strings whose
 * difference tends to 0 (one note), adds and multiplies notes turn by turn,
 * tells positive from zero and orders notes by eventually positive
 * differences, and finally closes in on a least upper bound with two pegs,
 * one from above and one from below, halving the gap each turn. Stars come
 * from turns beyond par and wrong tests.
 */
export const sasandoGame: GameModule<Spec, Labels> = ({ stage, level, labels, emit }) => {
  const { spec } = level;
  const life = { isAlive: true };
  const tween = createTweener(stage);
  const scene = buildScene(stage, spec, labels);
  const state = createState(spec);
  const view = createView(spec, labels, scene);
  const refresh = () => view.sync(state);
  const flow = createFlow({ stage, tween, spec, labels, scene, state, emit, refresh, alive: () => life.isAlive });
  const tuning = createTuning(labels, state, flow);
  const choosing = createChoosing(labels, state, flow);
  const bisect = createBisect(labels, state, flow);
  const input = createInput({ stage, state, flow, tuning, choosing, bisect, plaqueIds: scene.plaqueIds, press: scene.pressPlaque });
  const layout = createLayout(stage, dimsOf(spec, labels), (plan) => {
    scene.place(plan);
    refresh();
  });

  layout.fit();
  flow.openStep(0);

  const stopTick = stage.onFrame((deltaSeconds, elapsed) => {
    layout.fit();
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
};
