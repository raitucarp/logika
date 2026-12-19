import { match } from "ts-pattern";
import type { IsoStage, StagePointer } from "../engine";
import type { Build } from "./build";
import type { Controller } from "./controller";
import type { Flow } from "./flow";
import type { Probe } from "./probe";
import type { Target } from "./state";

/** Runs a key action and reports the key as handled (so the page does not scroll). */
const handled = (action: () => unknown) => {
  action();
  return true;
};

const LETTERS = "abcdefghi";

/**
 * Maps pointer and keyboard input to the controller. Keys: 1–9 choose a
 * sack (or test it in a sealed mill), a–i pick a bakul (or an option card),
 * Enter runs the wheel, Backspace lifts the chosen sack's chutes, Escape
 * lets go, S and B say "the same" or "different" for two mills.
 */
export function createInput(stage: IsoStage, flow: Flow, controller: Controller, build: Build, probe: Probe) {
  const { test, answer, verdict } = probe;
  const { pickSack, pickBasket, run, clearSack, letGo } = build;
  const { hoverAt, tap } = controller;
  const { state } = flow;
  const targetAt = ({ clientX, clientY }: StagePointer): Target | null => {
    const userData = stage.pick(clientX, clientY)?.userData;
    return userData ? { sack: userData.sack, basket: userData.basket, chute: userData.chute, button: userData.button, house: userData.house } : null;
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
    const round = flow.round();
    const sack = /^[1-9]$/.test(key) ? round.sacks[Number(key) - 1] : undefined;
    const letter = key.length === 1 ? LETTERS.indexOf(key.toLowerCase()) : -1;
    const basket = round.kind === "build" && letter >= 0 ? round.baskets[letter] : undefined;
    return match(round.kind)
      .with("build", () =>
        match(key)
          .when(() => !!sack, () => handled(() => pickSack(sack ?? "")))
          .when(() => !!basket, () => handled(() => pickBasket(basket ?? "")))
          .with("Enter", () => handled(() => void run()))
          .with("Backspace", "Delete", () => handled(clearSack))
          .with("Escape", () => handled(letGo))
          .otherwise(() => false)
      )
      .with("probe", () =>
        match(key)
          .when(() => !!sack, () => handled(() => void test(sack ?? "")))
          .when(() => letter >= 0, () => handled(() => answer(letter)))
          .otherwise(() => false)
      )
      .with("compare", () =>
        match(key.toLowerCase())
          .when(() => !!sack, () => handled(() => void test(sack ?? "")))
          .with("s", () => handled(() => verdict(true)))
          .with("b", () => handled(() => verdict(false)))
          .otherwise(() => false)
      )
      .exhaustive();
  };

  return { onPointer, onKey };
}
