import { map } from "lodash-es";
import { createTweener } from "../engine";
import type { GameModule } from "../engine";
import { createActions } from "./actions";
import { createFlow } from "./flow";
import { createInput } from "./input";
import { createLayout } from "./layout";
import { roundInfo } from "./round";
import { buildScene } from "./scene";
import { createState } from "./state";
import { createView } from "./view";
import type { Labels, Spec } from "./types";

/**
 * "Saf Penari Saman": a rhythm-and-formation game at a Saman performance in
 * a Gayo village by Lake Lut Tawar. The dancers kneel in one saf (the
 * domain); each lays a sash on a kerawang mat in the front row (the
 * codomain). Aman Sabri calls a contract (surjektif: no empty mat;
 * injektif: no shared mat; bijektif: both) and the formation is judged on
 * the last beat of the bar, so the player moves, swaps, rolls mats or
 * refuses an impossible contract before the clap. Chant rounds set the
 * formation by a rule over ℕ and ask for its witnesses; walk-back rounds
 * call each mat and the one dancer on it must answer.
 */
export const samanGame: GameModule<Spec, Labels> = ({ stage, level, labels, emit }) => {
  const { spec } = level;
  const life = { isAlive: true };
  const alive = () => life.isAlive;
  const tween = createTweener(stage);
  const infos = map(spec.rounds, (round, index) => roundInfo(spec, round, index));
  const scene = buildScene(stage, spec, labels);
  const state = createState(spec);
  const view = createView(labels, scene, stage.palette, () => infos[state.round] ?? infos[0]);
  const refresh = () => view.sync(state);
  const flow = createFlow({ stage, tween, spec, labels, scene, state, infos, emit, refresh, alive });
  const actions = createActions(labels, state, flow, scene);
  const input = createInput(stage, state, flow, actions, () => view.syncMarkers(state));
  const layout = createLayout(stage, labels, infos, (plan) => {
    scene.place(plan);
    refresh();
  });

  flow.openRound(0);
  layout.fit(state.round);

  const stopTick = stage.onFrame((deltaSeconds, elapsed) => {
    layout.fit(state.round);
    scene.tick(deltaSeconds, elapsed);
    flow.tickBeat(deltaSeconds);
    view.tick(deltaSeconds, state);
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
