import { createTweener } from "../engine";
import type { GameModule } from "../engine";
import { createAturan } from "./aturan";
import { createCount } from "./count";
import { createDecide } from "./decide";
import { createFlow } from "./flow";
import { createInput } from "./input";
import { createLayout } from "./layout";
import { createLinking } from "./linking";
import { buildScene } from "./scene";
import { createState } from "./state";
import { createView } from "./view";
import type { Labels, Specification } from "./types";
import type { Plan } from "./layout";

/**
 * "Dulang Begibung Sasak": a pair-linking puzzle at a Sasak begibung feast
 * at the foot of Rinjani. The player ties ropes between two rows (diners
 * and finger bowls, plates, trays and their tembolaq covers) and proves
 * "the same size" by the ropes alone: a bijection is served, a row used up
 * while the other has something left is "not the same", and counting is
 * Amaq Jamil's temptation. Identity (each diner to their own mat), turning
 * every rope around (the inverse) and joining two boards (composition) are
 * moves; endless rows are linked by a rule card, checked at any position
 * on the keypad and questioned by Amaq Jamil and Baiq Nur. Late levels join
 * two disjoint trays and number an endless list by skipping repeats. Stars
 * come from mistakes, counts given in to and failed rules.
 */
export const begibungGame: GameModule<Specification, Labels> = ({ stage, level, labels, emit }) => {
  const { specification } = level;
  const life = { isAlive: true };
  const tween = createTweener(stage);
  const scene = buildScene(stage, labels);
  const state = createState(specification);
  const view = createView(labels, scene);
  const step = () => specification.steps[state.step] ?? specification.steps[0];
  const refresh = () => view.synchronize(step(), state);
  const placePlan = (plan: Plan) => {
    scene.place(plan);
    refresh();
  };
  const layout = createLayout(stage, labels, step, placePlan);
  const onStep = () => layout.refit();
  const isSessionAlive = () => life.isAlive;
  const flow = createFlow({
    stage,
    tween,
    specification,
    labels,
    scene,
    state,
    emit,
    refresh,
    onStep: onStep,
    alive: isSessionAlive,
  });
  const linking = createLinking(labels, state, flow, scene);
  const decide = createDecide(labels, state, flow, scene, linking);
  const aturan = createAturan(labels, state, flow, scene);
  const count = createCount(labels, state, flow, scene, tween);
  const endless = () => step().kind === "aturan";
  const refreshMarkers = () => view.synchronizeMarkers(state);
  const input = createInput(stage, state, { linking, decide, aturan, count, endless }, refreshMarkers);

  flow.openStep(0);
  const advanceFrame = (deltaSeconds: number, elapsed: number) => {
    layout.fit();
    scene.tick(deltaSeconds, elapsed, state.offerLeft !== null || state.isBusy);
    flow.tickOffers(deltaSeconds);
    view.tick(deltaSeconds, state);
  };

  const stopTick = stage.onFrame(advanceFrame);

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
