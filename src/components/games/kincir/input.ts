import { match } from "ts-pattern";
import type { IsometricStage, StagePointer } from "../engine";
import type { Build } from "./build";
import type { Controller } from "./controller";
import type { Flow } from "./flow";
import type { Probe } from "./probe";
import type { Target } from "./state";
import { constant } from "lodash-es";
import type { GuardedAction } from "../engine/types";

/** Runs a key action and reports the key as handled (so the page does not scroll). */
const handled = (action: GuardedAction) => {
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
export function createInput(stage: IsometricStage, flow: Flow, controller: Controller, build: Build, probe: Probe) {
  const { test, answer, verdict } = probe;
  const { pickSack, pickBasket, run, clearSack, letGo } = build;
  const { hoverAt, tap } = controller;
  const { state } = flow;
  const targetAt = ({ clientX, clientY }: StagePointer): Target | null => {
    const userData = stage.pick(clientX, clientY)?.userData;
    return userData
      ? {
          sack: userData.sack,
          basket: userData.basket,
          chute: userData.chute,
          button: userData.button,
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
    const round = flow.round();
    const sack = /^[1-9]$/.test(key) ? round.sacks[Number(key) - 1] : undefined;
    const letter = key.length === 1 ? LETTERS.indexOf(key.toLowerCase()) : -1;
    const basket = round.kind === "build" && letter >= 0 ? round.baskets[letter] : undefined;
    const whenBuild = () => {
      const whenBuildSackKey = () => {
        const pickKeyedSack = () => pickSack(sack ?? "");
        return handled(pickKeyedSack);
      };
      const whenHasBasket = () => {
        const pickKeyedBasket = () => pickBasket(basket ?? "");
        return handled(pickKeyedBasket);
      };
      const whenEnter = () => {
        const startWheelRun = () => void run();
        return handled(startWheelRun);
      };
      const whenBackspaceOrDelete = () => handled(clearSack);
      const whenEscape = () => handled(letGo);
      return match(key)
        .when(constant(!!sack), whenBuildSackKey)
        .when(constant(!!basket), whenHasBasket)
        .with("Enter", whenEnter)
        .with("Backspace", "Delete", whenBackspaceOrDelete)
        .with("Escape", whenEscape)
        .otherwise(constant(false));
    };
    const whenProbe = () => {
      const whenProbeSackKey = () => {
        const testKeyedSack = () => void test(sack ?? "");
        return handled(testKeyedSack);
      };
      const whenLetterAboveZero = () => {
        const answerKeyedLetter = () => answer(letter);
        return handled(answerKeyedLetter);
      };
      return match(key)
        .when(constant(!!sack), whenProbeSackKey)
        .when(constant(letter >= 0), whenLetterAboveZero)
        .otherwise(constant(false));
    };
    const whenCompare = () => {
      const whenProbeSackKey = () => {
        const testKeyedSack = () => void test(sack ?? "");
        return handled(testKeyedSack);
      };
      const whenSameKey = () => {
        const declareSameMills = () => verdict(true);
        return handled(declareSameMills);
      };
      const whenDifferentKey = () => {
        const declareDifferentMills = () => verdict(false);
        return handled(declareDifferentMills);
      };
      return match(key.toLowerCase())
        .when(constant(!!sack), whenProbeSackKey)
        .with("s", whenSameKey)
        .with("b", whenDifferentKey)
        .otherwise(constant(false));
    };
    return match(round.kind)
      .with("build", whenBuild)
      .with("probe", whenProbe)
      .with("compare", whenCompare)
      .exhaustive();
  };

  return { onPointer, onKey };
}
