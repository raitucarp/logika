import { createTweener } from "../engine";
import type { GameModule } from "../engine";
import { createActions } from "./actions";
import { createFlow } from "./flow";
import { createInput } from "./input";
import { createLayout } from "./layout";
import { buildScene } from "./scene";
import { createState } from "./state";
import { createView } from "./view";
import type { Labels, Specification } from "./types";
import type { Plan } from "./plan";

/**
 * "Uji Laik Sandeq Mandar": an inspection and counterexample hunt on the
 * beach of Majene before the Sandeq race. Every boat carries a number system
 * with its + and × (and sometimes its order). For each law of the checklist
 * (the eight laws of a commutative ring, the order laws of an ordered ring,
 * the multiplicative inverse of an ordered field, well-definedness, and the
 * steps that make √2 and α + β cuts) the player either hands Haruna a witness
 * from the cargo that breaks it, checked exactly, or certifies it with the
 * right reason plank; a few cases that happened to work are never a reason.
 * Stars come from wrong witnesses, wrong reasons and Indah's calculations.
 */
export const sandeqGame: GameModule<Specification, Labels> = ({ stage, level, labels, emit }) => {
  const { specification } = level;
  const life = { isAlive: true };
  const tween = createTweener(stage);
  const scene = buildScene(stage, specification, labels);
  const state = createState(specification);
  const view = createView(specification, labels, scene);
  const refresh = () => view.synchronize(state);
  const isSessionAlive = () => life.isAlive;
  const flow = createFlow({ stage, tween, specification, labels, scene, state, emit, refresh, alive: isSessionAlive });
  const actions = createActions(specification, labels, state, flow, scene, view);
  const refreshMarkers = () => view.synchronizeMarkers(state);
  const input = createInput(stage, state, flow, scene, actions, refreshMarkers);
  const applyPlan = (plan: Plan) => {
    scene.place(plan);
    refresh();
  };
  const layout = createLayout(stage, specification, labels, applyPlan);

  layout.fit();
  void flow.openStep(0);
  const advanceBeach = (deltaSeconds: number, elapsed: number) => {
    layout.fit();
    scene.tick(deltaSeconds, elapsed);
  };

  const stopTick = stage.onFrame(advanceBeach);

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
