import { map } from "lodash-es";
import { createTweener } from "../engine";
import type { GameModule } from "../engine";
import { createActions } from "./actions";
import { createFlow } from "./flow";
import { createInput } from "./input";
import { createLayout } from "./layout";
import { buildScene } from "./scene";
import { createState } from "./state";
import { createView } from "./view";
import type { Labels, Spec } from "./types";

/**
 * "Kedai Tepian Musi": a twin-control puzzle on the Musi in Palembang. Two
 * builders on opposite banks make the same numbers differently (integers as
 * classes [a, b] of pairs of naturals, or the naturals plus new negatives;
 * rival ordered pairs; fractions as classes or in lowest terms; reals as cuts
 * or decimals). One lever on the kedai terrace drives both rafts at once, and
 * a stop is reached only when both float at their goals: every move has a
 * counterpart, so the two structures behave alike although their objects
 * differ. A lever is refused as a whole (a desync) when a raft would sink
 * under its record or when a natural number is handed to a bank without
 * naturals (it must be translated to [n, 0]). Once every lever is checked,
 * the builds can be forgotten: only numbers remain. Questions at the kedai
 * close some levels. Stars come from desyncs, wrong answers and extra moves.
 */
export const musiGame: GameModule<Spec, Labels> = ({ stage, level, labels, emit }) => {
  const { spec } = level;
  const life = { isAlive: true };
  const alive = () => life.isAlive;
  const tween = createTweener(stage);
  const scene = buildScene(stage, spec, labels);
  const state = createState(spec);
  const view = createView(spec, labels, scene);
  const refresh = () => view.sync(state);
  const flow = createFlow({ stage, tween, spec, labels, scene, state, emit, refresh, alive });
  const actions = createActions(spec, labels, state, flow);
  const plaqueIds = () => map(scene.layer.plaques?.plaques ?? [], "id");
  const press = (id: string) => scene.layer.plaques?.plaques.find((plaque) => plaque.id === id)?.press();
  const input = createInput({ stage, state, flow, actions, plaqueIds, press, onHover: () => view.syncMarkers(state) });
  const layout = createLayout(stage, spec, labels, (plan) => {
    scene.place(plan);
    refresh();
  });

  layout.fit();
  flow.sync();
  flow.intro();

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
