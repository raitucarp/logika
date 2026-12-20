import { createTweener } from "../engine";
import type { GameModule } from "../engine";
import { createActions } from "./actions";
import { createFlow } from "./flow";
import { createInput } from "./input";
import { createLayout, plaqueCount } from "./layout";
import { buildScene } from "./scene";
import { createState } from "./state";
import { createView } from "./view";
import type { Labels, Specification } from "./types";
import type { Plan } from "./plan";

/**
 * "Nada Diagonal Kolintang": a card duel in Oma Tine's kolintang studio in
 * Tomohon. Rio lays down his songbook, an endless list of endless songs of
 * strikes and rests, and claims it holds every tune. The player answers
 * with a counter-card composed lane by lane: beat n stands against card n's
 * own beat n, and only the opposite beat beats it (Cantor's diagonal
 * method). Copying the diagonal lets a card survive; flipping a beat that
 * already won wastes a token; Rio may slip the new song into his book, and
 * a new diagonal beats it again. Rio then names cards, near or far ("the
 * thousandth song"), and the player must say where the counter-card surely
 * differs. Later duels read rows as sets of numbers (subsets of ℤ⁺ and of
 * ℕ) and as functions ℤ⁺ → ℤ⁺. Stars come from mistakes and wasted tokens.
 */
export const kolintangGame: GameModule<Specification, Labels> = ({ stage, level, labels, emit }) => {
  const { specification } = level;
  const life = { isAlive: true };
  const tween = createTweener(stage);
  const scene = buildScene(stage, labels, plaqueCount(specification, labels));
  const state = createState(specification);
  const view = createView(specification, labels, scene);
  const refresh = () => view.synchronize(state);
  const isSessionAlive = () => life.isAlive;
  const flow = createFlow({ stage, tween, specification, labels, scene, state, emit, refresh, alive: isSessionAlive });
  const actions = createActions(labels, state, flow, scene);
  const refreshMarkers = () => view.synchronizeMarkers(state);
  const input = createInput(stage, specification, state, actions, refreshMarkers);
  const placeStagePlan = (plan: Plan) => {
    scene.place(plan);
    refresh();
  };
  const layout = createLayout(stage, specification, labels, placeStagePlan);

  layout.fit();
  flow.openStep(0);
  const advanceStageFrame = (deltaSeconds: number, elapsed: number) => {
    layout.fit();
    scene.tick(elapsed);
    view.tick(deltaSeconds, state);
  };

  const stopTick = stage.onFrame(advanceStageFrame);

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
