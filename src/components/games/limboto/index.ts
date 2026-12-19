import { map } from "lodash-es";
import { createTweener } from "../engine";
import type { GameModule } from "../engine";
import { createActs } from "./acts";
import { createFlow } from "./flow";
import { createInput } from "./input";
import { createLayout } from "./layout";
import { createProbe } from "./probe";
import { buildScene } from "./scene";
import { createState } from "./state";
import { createVerdicts } from "./verdicts";
import { createView } from "./view";
import type { Labels, Spec } from "./types";

/**
 * "Tiang Muka Air Limboto": a water-level management sim on Lake Limboto.
 * Each basin has a gauge post marked with fractions; the water line cuts
 * the post, and the wet marks are the set {q : q < v}, a Dedekind cut. The
 * player works the levers (rain, sluice gates whose sill stays dry at the
 * surface, pouring one basin into another, rule valves) to hit Om Ilyas's
 * targets without spilling, zooms the post to find marks between any two,
 * answers "the highest wet mark" with a higher one, judges proposed sets by
 * the clauses of a cut, reaches √2 where no gate can, orders basins by
 * their wet marks, splits canal marks into sums, and ties the flood rope at
 * the union of a season. Stars come from mistakes, spills and wasted levers.
 */
export const limbotoGame: GameModule<Spec, Labels> = ({ stage, level, labels, emit }) => {
  const { spec } = level;
  const life = { isAlive: true };
  const alive = () => life.isAlive;
  const tween = createTweener(stage);
  const scene = buildScene(stage, spec, labels);
  const state = createState(spec);
  const view = createView(spec, labels, scene);
  const refresh = () => view.sync(state);
  const flow = createFlow({ stage, tween, spec, labels, scene, state, emit, refresh, alive });
  const acts = createActs(spec, labels, state, flow);
  const probe = createProbe(spec, labels, state, flow);
  const verdicts = createVerdicts(spec, labels, state, flow);
  const plaqueIds = () => map(scene.layer.plaques?.plaques ?? [], "id");
  const pressPlaque = (id: string) => scene.layer.plaques?.plaques.find((plaque) => plaque.id === id)?.press();
  const input = createInput({ stage, spec, labels, state, flow, acts, probe, verdicts, plaqueIds, pressPlaque, onHover: () => view.syncMarkers(state) });
  const layout = createLayout(stage, spec, labels, (plan) => {
    state.count = plan.count;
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
