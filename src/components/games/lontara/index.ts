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
import { createTrips } from "./trip";
import { createVerdict } from "./verdict";
import { createView } from "./view";
import type { Labels, Spec } from "./types";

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
export const lontaraGame: GameModule<Spec, Labels> = ({ stage, level, labels, emit }) => {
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
  const trips = createTrips(stage, scene, labels, alive);
  const verdict = createVerdict(labels, state, flow, scene, trips, alive);
  const actions = createActions(labels, state, flow, scene);
  const input = createInput(stage, state, flow, actions, verdict, () => view.syncMarkers(state));
  const layout = createLayout(stage, labels, infos, (plan) => {
    scene.place(plan);
    refresh();
  });

  flow.openRound(0);
  layout.fit(state.round);

  const stopTick = stage.onFrame((deltaSeconds, elapsed) => {
    layout.fit(state.round);
    scene.tick(deltaSeconds, elapsed);
    flow.tickTide(deltaSeconds);
    view.tick(deltaSeconds, elapsed, state);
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
