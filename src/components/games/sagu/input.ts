import { constant, keys } from "lodash-es";
import { match } from "ts-pattern";
import type { IsometricStage, StagePointer } from "../engine";
import type { Actions } from "./actions";
import type { Controller } from "./controller";
import type { Flow } from "./flow";
import { activeRuns, type Target } from "./state";
import type { GuardedAction } from "../engine/types";

/** Runs a key action and reports the key as handled (so the page does not scroll). */
const handled = (action: GuardedAction) => {
  action();
  return true;
};

const LETTERS = "abcdefghijklmnopqrs";

/**
 * Maps pointer and keyboard input to the controller. Keys: 1–3 choose an
 * order tab, letters pick stations in board order (or, for a laid line,
 * the pot of that name, else pots top to bottom), Enter sends,
 * Backspace clears, T refuses (or says "Tidak"), Y says "Ya".
 */
export function createInput(stage: IsometricStage, flow: Flow, controller: Controller, action: Actions) {
  const { choose, send, clear, answer, refuse, pot, addStation } = action;
  const { hoverAt, tap } = controller;
  const { state, specification, scene, hasPots } = flow;
  const targetAt = ({ clientX, clientY }: StagePointer): Target | null => {
    const userData = stage.pick(clientX, clientY)?.userData;
    return userData
      ? {
          station: userData.station,
          tab: userData.tab,
          button: userData.button,
          pot: userData.pot,
          house: userData.house,
        }
      : null;
  };

  const onPointer = (pointer: StagePointer) => {
    if (state.isDone) return;
    const target = targetAt(pointer);
    const whenMove = () => hoverAt(target);
    const whenDown = () => tap(target);
    match(pointer.kind).with("move", whenMove).with("down", whenDown).with("up", constant(undefined)).exhaustive();
  };

  const onKey = (key: string): boolean => {
    if (state.isDone) return false;
    const run = flow.run();
    const order = run ? specification.orders[run.index] : null;
    const isLaidPot = !!order && order.kind === "make" && !!order.laid && hasPots;
    const isClaim = order?.kind === "claim";
    const letter = key.length === 1 ? LETTERS.indexOf(key.toLowerCase()) : -1;
    const tab = /^[1-3]$/.test(key) ? activeRuns(state)[Number(key) - 1] : undefined;
    const pots = keys(scene.pots);
    const whenHasTab = () => {
      const chooseTab = () => choose(tab?.index ?? 0);
      return handled(chooseTab);
    };
    const whenEnter = () => {
      const sendBatch = () => void send();
      return handled(sendBatch);
    };
    const whenBackspaceOrDelete = () => handled(clear);
    const whenY = () => {
      const confirmClaim = () => answer(true);
      return isClaim ? handled(confirmClaim) : false;
    };
    const whenRefuseKey = () => {
      const denyOrRefuse = () => (isClaim ? answer(false) : refuse());
      return handled(denyOrRefuse);
    };
    const isPotName = () => isLaidPot && pots.includes(key.toLowerCase());
    const whenPotName = () => {
      const pickNamedPot = () => pot(key.toLowerCase());
      return handled(pickNamedPot);
    };
    const whenPotLetter = () => {
      const pickLetteredPot = () => pot(pots[letter]);
      return handled(pickLetteredPot);
    };
    const whenStationLetter = () => {
      const addLetteredStation = () => addStation(specification.stations[letter].id);
      return handled(addLetteredStation);
    };
    return match(key.toLowerCase())
      .when(constant(!!tab), whenHasTab)
      .with("enter", whenEnter)
      .with("backspace", "delete", whenBackspaceOrDelete)
      .with("y", whenY)
      .with("t", whenRefuseKey)
      .when(isPotName, whenPotName)
      .when(constant(isLaidPot && letter >= 0 && letter < pots.length), whenPotLetter)
      .when(constant(!isLaidPot && letter >= 0 && letter < specification.stations.length), whenStationLetter)
      .otherwise(constant(false));
  };

  return { onPointer, onKey };
}
