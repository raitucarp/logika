import { createTweener } from "../engine";
import type { GameModule } from "../engine";
import { createFlow } from "./flow";
import { createInput } from "./input";
import { createLayout } from "./layout";
import { maxPlanksOf } from "./planks";
import { expandSteps } from "./rounds";
import { buildScene } from "./scene";
import { createState } from "./state";
import { createToaster } from "./toaster";
import { createView } from "./view";
import type { Labels, Specification } from "./types";
import type { Plan } from "./plan";

/**
 * "Meriam Karbit Kapuas": a cannon timing arcade on the bank of the Kapuas
 * in Pontianak on the night before Lebaran. A numbered row of log cannons
 * 1, 2, 3, … goes on without end; Iman walks the row on the beat and the
 * player fires exactly the cannons of a set, so the set becomes its 0/1
 * pattern f(Z) on Kak Ros' board across the river. The rules grow with the
 * ideas of reduction: patterns sent back to the set they come from (f is
 * surjective), Iman's "list of all sets" fired row by row and then the
 * flipped diagonal that no row produced, Wak Dolah's proposals judged for
 * the direction of the borrowing (surjective onto 𝔹^ω, injective into A),
 * functions ℕ → ℕ and sequences as patterns, and partial functions to {0}
 * where silence means "undefined". Stars come from misfires, missed
 * cannons and wrong judgements; slow tempo never costs a star.
 */
export const karbitGame: GameModule<Specification, Labels> = ({ stage, level, labels, emit }) => {
  const { specification } = level;
  const life = { isAlive: true };
  const alive = () => life.isAlive;
  const tween = createTweener(stage);
  const toaster = createToaster(emit);
  const expanded = expandSteps(specification);
  const scene = buildScene(stage, specification, labels, maxPlanksOf(labels, expanded.rounds));
  const state = createState(specification);
  const view = createView(specification, labels, expanded, scene);
  const refresh = () => view.synchronize(state);
  const flow = createFlow({
    stage,
    tween,
    specification,
    labels,
    expanded,
    scene,
    state,
    toaster,
    emit,
    refresh,
    alive,
  });
  const refreshMarkers = () => view.synchronizeMarkers(state);
  const input = createInput(stage, state, flow, refreshMarkers);
  const placeLayout = (plan: Plan) => {
    scene.place(plan);
    refresh();
  };
  const layout = createLayout(stage, specification, labels, expanded, placeLayout);

  layout.fit();
  flow.openRound(0);
  const updateFrame = (deltaSeconds: number, elapsed: number) => {
    layout.fit();
    flow.tickBeat(deltaSeconds);
    toaster.tick(deltaSeconds);
    view.tick(deltaSeconds, elapsed, state);
  };

  const stopTick = stage.onFrame(updateFrame);

  return {
    dispose: () => {
      life.isAlive = false;
      stopTick();
      tween.dispose();
      scene.smoke.clear();
    },
    onPointer: input.onPointer,
    onKey: input.onKey,
  };
};
