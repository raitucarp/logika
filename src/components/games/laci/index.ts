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
import type { Labels, Spec } from "./types";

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
export const laciGame: GameModule<Spec, Labels> = ({ stage, level, labels, emit }) => {
  const spec = level.spec;
  const life = { alive: true };
  const alive = () => life.alive;
  const tween = createTweener(stage);
  const scene = buildScene(stage, spec, labels);
  const state = createState(spec);
  state.cellCodes = { ...knownCells(spec, flatMap(scene.rows)), ...state.cellCodes };
  const view = createView(spec, labels, scene);
  const refresh = () => view.sync(state);
  const flow = createFlow({ stage, tween, spec, labels, scene, state, emit, refresh, alive });
  const actions = createActions(spec, labels, state, flow, scene);
  const picks = createPicks(spec, labels, state, flow, scene);
  const width = () => scene.layer.plan?.W ?? 10;
  const input = createInput(stage, state, actions, picks, width, () => view.syncMarkers(state));
  const layout = createLayout(stage, spec, labels, scene.rows, (plan) => {
    state.offset = Math.floor(state.offset / plan.W) * plan.W;
    scene.place(plan);
    refresh();
  });

  layout.fit();
  flow.openStep(0);

  const stopTick = stage.onFrame((dt, elapsed) => {
    layout.fit();
    scene.tick(dt, elapsed);
    flow.tickWait(dt);
    view.tick(dt, state);
  });

  return {
    dispose: () => {
      life.alive = false;
      stopTick();
      tween.dispose();
    },
    onPointer: input.onPointer,
    onKey: input.onKey,
  };
};
