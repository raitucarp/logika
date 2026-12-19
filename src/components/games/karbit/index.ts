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
import type { Labels, Spec } from "./types";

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
export const karbitGame: GameModule<Spec, Labels> = ({ stage, level, labels, emit }) => {
  const { spec } = level;
  const life = { isAlive: true };
  const alive = () => life.isAlive;
  const tween = createTweener(stage);
  const toaster = createToaster(emit);
  const expanded = expandSteps(spec);
  const scene = buildScene(stage, spec, labels, maxPlanksOf(labels, expanded.rounds));
  const state = createState(spec);
  const view = createView(spec, labels, expanded, scene);
  const refresh = () => view.sync(state);
  const flow = createFlow({ stage, tween, spec, labels, ex: expanded, scene, state, toaster, emit, refresh, alive });
  const input = createInput(stage, state, flow, () => view.syncMarkers(state));
  const layout = createLayout(stage, spec, labels, expanded, (plan) => {
    scene.place(plan);
    refresh();
  });

  layout.fit();
  flow.openRound(0);

  const stopTick = stage.onFrame((deltaSeconds, elapsed) => {
    layout.fit();
    flow.tickBeat(deltaSeconds);
    toaster.tick(deltaSeconds);
    view.tick(deltaSeconds, elapsed, state);
  });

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
