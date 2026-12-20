import { map } from "lodash-es";
import { createTweener } from "../engine";
import type { GameModule } from "../engine";
import { createActions } from "./actions";
import { createFlow } from "./flow";
import { createInput } from "./input";
import { createLayout } from "./layout";
import { roundInformation } from "./round";
import { buildScene } from "./scene";
import { createState } from "./state";
import { createView } from "./view";
import type { Labels, Specification, RoundSpecification } from "./types";
import type { Plan } from "./plan";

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
export const samanGame: GameModule<Specification, Labels> = ({ stage, level, labels, emit }) => {
  const { specification } = level;
  const life = { isAlive: true };
  const alive = () => life.isAlive;
  const tween = createTweener(stage);
  const describeRound = (round: RoundSpecification, index: number) => roundInformation(specification, round, index);
  const information = map(specification.rounds, describeRound);
  const scene = buildScene(stage, specification, labels);
  const state = createState(specification);
  const readRoundInformation = () => information[state.round] ?? information[0];
  const view = createView(labels, scene, stage.palette, readRoundInformation);
  const refresh = () => view.synchronize(state);
  const flow = createFlow({
    stage,
    tween,
    specification,
    labels,
    scene,
    state,
    roundInformation: information,
    emit,
    refresh,
    alive,
  });
  const actions = createActions(labels, state, flow, scene);
  const refreshMarkers = () => view.synchronizeMarkers(state);
  const input = createInput(stage, state, flow, actions, refreshMarkers);
  const applyPlan = (plan: Plan) => {
    scene.place(plan);
    refresh();
  };
  const layout = createLayout(stage, labels, information, applyPlan);

  flow.openRound(0);
  layout.fit(state.round);
  const advancePerformance = (deltaSeconds: number, elapsed: number) => {
    layout.fit(state.round);
    scene.tick(deltaSeconds, elapsed);
    flow.tickBeat(deltaSeconds);
    view.tick(deltaSeconds, state);
  };

  const stopTick = stage.onFrame(advancePerformance);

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
