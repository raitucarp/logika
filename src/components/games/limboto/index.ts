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
import type { Labels, Specification } from "./types";
import type { Plan } from "./plan";

interface Plaque {
  id: string;
}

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
export const limbotoGame: GameModule<Specification, Labels> = ({ stage, level, labels, emit }) => {
  const { specification } = level;
  const life = { isAlive: true };
  const alive = () => life.isAlive;
  const tween = createTweener(stage);
  const scene = buildScene(stage, specification, labels);
  const state = createState(specification);
  const view = createView(specification, labels, scene);
  const refresh = () => view.synchronize(state);
  const flow = createFlow({ stage, tween, specification, labels, scene, state, emit, refresh, alive });
  const acts = createActs(specification, labels, state, flow);
  const probe = createProbe(specification, labels, state, flow);
  const verdicts = createVerdicts(specification, labels, state, flow);
  const plaqueIds = () => map(scene.layer.plaques?.plaques ?? [], "id");
  const pressPlaque = (id: string) => {
    const isPressedPlaque = (plaque: Plaque) => plaque.id === id;
    return scene.layer.plaques?.plaques.find(isPressedPlaque)?.press();
  };
  const onHover = () => view.synchronizeMarkers(state);
  const input = createInput({
    stage,
    specification,
    labels,
    state,
    flow,
    acts,
    probe,
    verdicts,
    plaqueIds,
    pressPlaque,
    onHover: onHover,
  });
  const placeLakePlan = (plan: Plan) => {
    state.count = plan.count;
    scene.place(plan);
    refresh();
  };
  const layout = createLayout(stage, specification, labels, placeLakePlan);

  layout.fit();
  flow.openStep(0);
  const advanceLakeFrame = (deltaSeconds: number, elapsed: number) => {
    layout.fit();
    scene.tick(deltaSeconds, elapsed);
  };

  const stopTick = stage.onFrame(advanceLakeFrame);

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
