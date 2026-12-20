import { match } from "ts-pattern";
import type { IsometricStage, StagePointer } from "../engine";
import type { Actions } from "./actions";
import type { Flow } from "./flow";
import { sameTarget, type SessionState, type Target } from "./state";
import type { Verdict } from "./verdict";
import { constant } from "lodash-es";
import type { GuardedAction } from "../engine/types";

/** Runs a key action and reports the key as handled (so the page does not scroll). */
const handled = (action: GuardedAction) => () => {
  action();
  return true;
};

const CARD_KEYS = "asdfghjkl";

/**
 * Maps pointer and keyboard input to the actions. Keys: 1–9 pick the sign at
 * that place on the rack, a s d f g h j k l the spelling at that place on
 * the mat, Space or Enter tests (Uji), Backspace declares Mustahil, Escape
 * puts a picked piece down.
 */
export function createInput(
  stage: IsometricStage,
  state: SessionState,
  flow: Flow,
  actions: Actions,
  verdict: Verdict,
  onHover: VoidFunction
) {
  const { test, refuse } = verdict;
  const { pickSign, pickCard, deselect } = actions;
  const targetAt = ({ clientX, clientY }: StagePointer): Target | null => {
    const data = stage.pick(clientX, clientY)?.userData;
    return data ? { sign: data.sign, card: data.card, button: data.button } : null;
  };

  const tap = (target: Target | null) => {
    const whenButtonUji = () => void test();
    const whenMustahil = () => refuse();
    const isSignTarget = ({ sign }: Target) => typeof sign === "string";
    const whenSignTapped = ({ sign }: Target) => pickSign(sign ?? "");
    const isCardTarget = ({ card }: Target) => typeof card === "string";
    const whenCardTapped = ({ card }: Target) => pickCard(card ?? "");
    return match(target ?? {})
      .with({ button: "uji" }, whenButtonUji)
      .with({ button: "mustahil" }, whenMustahil)
      .when(isSignTarget, whenSignTapped)
      .when(isCardTarget, whenCardTapped)
      .otherwise(constant(undefined));
  };

  const onPointer = (pointer: StagePointer) => {
    if (state.isDone) return;
    const target = targetAt(pointer);
    const whenMove = () => {
      if (sameTarget(target, state.hover) || (!target && !state.hover)) return;
      state.hover = target;
      onHover();
    };
    const whenDown = () => tap(target);
    match(pointer.kind).with("move", whenMove).with("down", whenDown).with("up", constant(undefined)).exhaustive();
  };

  const onKey = (key: string) => {
    if (state.isDone) return false;
    const specification = flow.information().specification;
    const isSignKey = (pressedKey: string) =>
      /^[1-9]$/.test(pressedKey) && Number(pressedKey) <= specification.signs.length;
    const whenSignKey = (pressedKey: string) => {
      const pickKeyedSign = () => pickSign(specification.signs[Number(pressedKey) - 1]);
      return handled(pickKeyedSign)();
    };
    const isCardKey = (pressedKey: string) =>
      CARD_KEYS.indexOf(pressedKey) >= 0 && CARD_KEYS.indexOf(pressedKey) < specification.spellings.length;
    const whenCardKey = (pressedKey: string) => {
      const pickKeyedCard = () => pickCard(specification.spellings[CARD_KEYS.indexOf(pressedKey)]);
      return handled(pickKeyedCard)();
    };
    const testDictionary = () => void test();
    const refuseDemand = () => refuse();
    const clearSelection = () => deselect();
    return match(key)
      .when(isSignKey, whenSignKey)
      .when(isCardKey, whenCardKey)
      .with(" ", "Enter", handled(testDictionary))
      .with("Backspace", handled(refuseDemand))
      .with("Escape", handled(clearSelection))
      .otherwise(constant(false));
  };

  return { onPointer, onKey };
}
