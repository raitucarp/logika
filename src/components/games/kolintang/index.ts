import { createTweener } from "../engine";
import type { GameModule } from "../engine";
import { createActions } from "./actions";
import { createFlow } from "./flow";
import { createInput } from "./input";
import { createLayout, plaqueCount } from "./layout";
import { buildScene } from "./scene";
import { createState } from "./state";
import { createView } from "./view";
import type { Labels, Spec } from "./types";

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
export const kolintangGame: GameModule<Spec, Labels> = ({ stage, level, labels, emit }) => {
  const { spec } = level;
  const life = { isAlive: true };
  const tween = createTweener(stage);
  const scene = buildScene(stage, labels, plaqueCount(spec, labels));
  const state = createState(spec);
  const view = createView(spec, labels, scene);
  const refresh = () => view.sync(state);
  const flow = createFlow({ stage, tween, spec, labels, scene, state, emit, refresh, alive: () => life.isAlive });
  const actions = createActions(labels, state, flow, scene);
  const input = createInput(stage, spec, state, actions, () => view.syncMarkers(state));
  const layout = createLayout(stage, spec, labels, (plan) => {
    scene.place(plan);
    refresh();
  });

  layout.fit();
  flow.openStep(0);

  const stopTick = stage.onFrame((deltaSeconds, elapsed) => {
    layout.fit();
    scene.tick(elapsed);
    view.tick(deltaSeconds, state);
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
