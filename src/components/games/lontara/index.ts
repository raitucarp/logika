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
import { createTrips } from "./trip";
import { createVerdict } from "./verdict";
import { createView } from "./view";
import type { Labels, Specification, RoundSpecification } from "./types";
import type { Plan } from "./plan";

/**
 * "Kamus Bolak-Balik Lontara": a cipher-and-dictionary puzzle in the house
 * of Puang Sitti, an old Bugis scribe in Soppeng. Every letter comes with a
 * translation table f from signs to Latin spellings; Baso writes the
 * reverse dictionary g, one entry per spelling, and the test sends the
 * letter there and back: every sign must come home (g(f(x)) = x, a left
 * inverse), every spelling must come home (f(g(y)) = y, a right inverse),
 * or both. When two signs share a spelling no left inverse exists, when a
 * spelling is never reached no right inverse exists, and the right move is
 * to declare Mustahil. Ink is spilled by failed tests, wrong verdicts and
 * missed tides; stars come from entries beyond the fewest, failed tests
 * and mistakes.
 */
export const lontaraGame: GameModule<Specification, Labels> = ({ stage, level, labels, emit }) => {
  const { specification } = level;
  const life = { isAlive: true };
  const alive = () => life.isAlive;
  const tween = createTweener(stage);
  const describeRound = (round: RoundSpecification, index: number) => roundInformation(specification, round, index);
  const information = map(specification.rounds, describeRound);
  const scene = buildScene(stage, specification, labels);
  const state = createState(specification);
  const readCurrentRound = () => information[state.round] ?? information[0];
  const view = createView(labels, scene, stage.palette, readCurrentRound);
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
  const trips = createTrips(stage, scene, labels, alive);
  const verdict = createVerdict(labels, state, flow, scene, trips, alive);
  const actions = createActions(labels, state, flow, scene);
  const refreshMarkers = () => view.synchronizeMarkers(state);
  const input = createInput(stage, state, flow, actions, verdict, refreshMarkers);
  const placeHousePlan = (plan: Plan) => {
    scene.place(plan);
    refresh();
  };
  const layout = createLayout(stage, labels, information, placeHousePlan);

  flow.openRound(0);
  layout.fit(state.round);
  const advanceHouseFrame = (deltaSeconds: number, elapsed: number) => {
    layout.fit(state.round);
    scene.tick(deltaSeconds, elapsed);
    flow.tickTide(deltaSeconds);
    view.tick(deltaSeconds, elapsed, state);
  };

  const stopTick = stage.onFrame(advanceHouseFrame);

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
