import { flatMap } from "lodash-es";
import { createTweener } from "../engine";
import type { GameModule } from "../engine";
import { createActions } from "./actions";
import { createFlow } from "./flow";
import { createInput } from "./input";
import { createLayout } from "./layout";
import { createPicks } from "./picks";
import { buildScene } from "./scene";
import { createState, knownCells } from "./state";
import { createView } from "./view";
import type { Labels, Specification } from "./types";
import type { Plan } from "./plan";

/**
 * "Laci Kode Gang Pinggir": a turn-based shelf placement puzzle in the old
 * herb shop of Engkong Liong in Gang Pinggir, Semarang. The herbs of the old
 * wall cabinet (drawer ⟨n, m⟩: row n, column m) move into ONE endless row
 * of numbered drawers, so the player literally builds a code from pairs to
 * numbers. Two pairs in one drawer is a collision (the code is not
 * injective), gaps leave the rack hollow, and Bu Darmi orders by pair (open
 * its drawer) or by code (read the pair back). The levels walk from free
 * placement to Cantor's zig-zag diagonals, triangular numbers and the
 * formula g(n, m) = (n+m+1)(n+m)/2 + n, decoding, comparing candidate
 * rules, fractions, strings of 0s and 1s and triples g(g(n, m), k). Stars
 * come from mistakes, slow orders, gaps and extra test sends.
 */
export const laciGame: GameModule<Specification, Labels> = ({ stage, level, labels, emit }) => {
  const { specification } = level;
  const life = { isAlive: true };
  const alive = () => life.isAlive;
  const tween = createTweener(stage);
  const scene = buildScene(stage, specification, labels);
  const state = createState(specification);
  state.cellCodes = { ...knownCells(specification, flatMap(scene.rows)), ...state.cellCodes };
  const view = createView(specification, labels, scene);
  const refresh = () => view.synchronize(state);
  const flow = createFlow({ stage, tween, specification, labels, scene, state, emit, refresh, alive });
  const actions = createActions(specification, labels, state, flow, scene);
  const picks = createPicks(specification, labels, state, flow, scene);
  const width = () => scene.layer.plan?.visibleDrawers ?? 10;
  const refreshMarkers = () => view.synchronizeMarkers(state);
  const input = createInput(stage, state, actions, picks, width, refreshMarkers);
  const placeShopPlan = (plan: Plan) => {
    const { visibleDrawers } = plan;
    state.offset = Math.floor(state.offset / visibleDrawers) * visibleDrawers;
    scene.place(plan);
    refresh();
  };
  const layout = createLayout(stage, specification, labels, scene.rows, placeShopPlan);

  layout.fit();
  flow.openStep(0);
  const advanceShopFrame = (deltaSeconds: number, elapsed: number) => {
    layout.fit();
    scene.tick(deltaSeconds, elapsed);
    flow.tickWait(deltaSeconds);
    view.tick(deltaSeconds, state);
  };

  const stopTick = stage.onFrame(advanceShopFrame);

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
