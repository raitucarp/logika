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
export const sandeqGame: GameModule<Spec, Labels> = ({ stage, level, labels, emit }) => {
  const { spec } = level;
  const life = { isAlive: true };
  const tween = createTweener(stage);
  const scene = buildScene(stage, spec, labels);
  const state = createState(spec);
  const view = createView(spec, labels, scene);
  const refresh = () => view.sync(state);
  const flow = createFlow({ stage, tween, spec, labels, scene, state, emit, refresh, alive: () => life.isAlive });
  const actions = createActions(spec, labels, state, flow, scene, view);
  const input = createInput(stage, state, flow, scene, actions, () => view.syncMarkers(state));
  const layout = createLayout(stage, spec, labels, (plan) => {
    scene.place(plan);
    refresh();
  });

  layout.fit();
  void flow.openStep(0);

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
