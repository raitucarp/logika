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
import type { Labels, Specification } from "./types";
import type { Plan } from "./plan";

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
export const palangGame: GameModule<Specification, Labels> = ({ stage, level, labels, emit }) => {
  const { specification } = level;
  const life = { isAlive: true };
  const tween = createTweener(stage);
  const scene = buildScene(stage, labels, plaqueCount(specification));
  const state = createState(specification);
  const view = createView(specification, labels, scene);
  const refresh = () => view.synchronize(state);
  const isSessionAlive = () => life.isAlive;
  const flow = createFlow({ stage, tween, specification, labels, scene, state, emit, refresh, alive: isSessionAlive });
  const actions = createActions(specification, labels, state, flow, scene);
  const cards = createCards(specification, labels, state, flow, scene);
  const refreshMarkers = () => view.synchronizeMarkers(state);
  const input = createInput(stage, specification, state, actions, cards, refreshMarkers);
  const placeYardPlan = (plan: Plan) => {
    scene.place(plan);
    refresh();
  };
  const layout = createLayout(stage, specification, labels, placeYardPlan);

  layout.fit();
  flow.openStep(0);
  const advanceYardFrame = (deltaSeconds: number, elapsed: number) => {
    layout.fit();
    scene.tick(elapsed);
    view.tick(deltaSeconds, state);
  };

  const stopTick = stage.onFrame(advanceYardFrame);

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
