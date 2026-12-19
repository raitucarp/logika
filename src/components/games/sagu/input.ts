import { keys } from "lodash-es";
import { match } from "ts-pattern";
import type { IsoStage, StagePointer } from "../engine";
import type { Actions } from "./actions";
import type { Controller } from "./controller";
import type { Flow } from "./flow";
import { activeRuns, type Target } from "./state";

/** Runs a key action and reports the key as handled (so the page does not scroll). */
const handled = (action: () => unknown) => {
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
export function createInput(stage: IsoStage, flow: Flow, controller: Controller, act: Actions) {
  const { choose, send, clear, answer, refuse, pot, addStation } = act;
  const { hoverAt, tap } = controller;
  const { state, spec, scene, hasPots } = flow;
  const targetAt = ({ clientX, clientY }: StagePointer): Target | null => {
    const userData = stage.pick(clientX, clientY)?.userData;
    return userData ? { station: userData.station, tab: userData.tab, button: userData.button, pot: userData.pot, house: userData.house } : null;
  };

  const onPointer = (pointer: StagePointer) => {
    if (state.isDone) return;
    const target = targetAt(pointer);
    match(pointer.kind)
      .with("move", () => hoverAt(target))
      .with("down", () => tap(target))
      .with("up", () => undefined)
      .exhaustive();
  };

  const onKey = (key: string): boolean => {
    if (state.isDone) return false;
    const run = flow.run();
    const order = run ? spec.orders[run.index] : null;
    const isLaidPot = !!order && order.kind === "make" && !!order.laid && hasPots;
    const isClaim = order?.kind === "claim";
    const letter = key.length === 1 ? LETTERS.indexOf(key.toLowerCase()) : -1;
    const tab = /^[1-3]$/.test(key) ? activeRuns(state)[Number(key) - 1] : undefined;
    const pots = keys(scene.pots);
    return match(key.toLowerCase())
      .when(() => !!tab, () => handled(() => choose(tab?.index ?? 0)))
      .with("enter", () => handled(() => void send()))
      .with("backspace", "delete", () => handled(clear))
      .with("y", () => (isClaim ? handled(() => answer(true)) : false))
      .with("t", () => handled(() => (isClaim ? answer(false) : refuse())))
      .when(() => isLaidPot && pots.includes(key.toLowerCase()), () => handled(() => pot(key.toLowerCase())))
      .when(() => isLaidPot && letter >= 0 && letter < pots.length, () => handled(() => pot(pots[letter])))
      .when(() => !isLaidPot && letter >= 0 && letter < spec.stations.length, () => handled(() => addStation(spec.stations[letter].id)))
      .otherwise(() => false);
  };

  return { onPointer, onKey };
}
