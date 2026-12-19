import { createTweener } from "../engine";
import type { GameModule } from "../engine";
import { createActions } from "./actions";
import { createCards } from "./cards";
import { createFlow } from "./flow";
import { createInput } from "./input";
import { createLayout, plaqueCount } from "./layout";
import { buildScene } from "./scene";
import { createState } from "./state";
import { createView } from "./view";
import type { Labels, Spec } from "./types";

/**
 * "Daftar Undangan Palang Pintu": a social deduction puzzle in a Betawi
 * kampung near Setu Babakan getting ready for palang pintu processions.
 * Every house x writes a guest list g(x). From testimonies, sealed lists
 * and Bang Jali's riddles the player works out, house by house, whether x
 * is on its own list, and so builds Ā = {x | x ∉ g(x)}, the list nobody
 * holds. Then Mpok Romlah claims some house holds Ā after all, and the
 * player unmasks the claim at that very house. Later rounds let the player
 * try to make a list equal Ā (it always breaks at its own house), let
 * every house invite only itself (x ↦ {x} is one-to-one), lay out all 2ⁿ
 * possible lists for 2–3 houses, trap Mpok Romlah's attempt to give every
 * list its own house with D = {g(B) | g(B) ∉ B}, and end on a riddle that
 * echoes Russell. Stars come from mistakes, guesses and extra seals.
 */
export const palangGame: GameModule<Spec, Labels> = ({ stage, level, labels, emit }) => {
  const { spec } = level;
  const life = { isAlive: true };
  const tween = createTweener(stage);
  const scene = buildScene(stage, labels, plaqueCount(spec));
  const state = createState(spec);
  const view = createView(spec, labels, scene);
  const refresh = () => view.sync(state);
  const flow = createFlow({ stage, tween, spec, labels, scene, state, emit, refresh, alive: () => life.isAlive });
  const actions = createActions(spec, labels, state, flow, scene);
  const cards = createCards(spec, labels, state, flow, scene);
  const input = createInput(stage, spec, state, actions, cards, () => view.syncMarkers(state));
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
