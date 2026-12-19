import { match } from "ts-pattern";
import type { IsoStage, StagePointer } from "../engine";
import type { Actions } from "./actions";
import type { Flow } from "./flow";
import { sameTarget, type SessionState, type Target } from "./state";
import type { Verdict } from "./verdict";

/** Runs a key action and reports the key as handled (so the page does not scroll). */
const handled = (action: () => unknown) => () => {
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
export function createInput(stage: IsoStage, state: SessionState, flow: Flow, actions: Actions, verdict: Verdict, onHover: () => void) {
  const { test, refuse } = verdict;
  const { pickSign, pickCard, deselect } = actions;
  const targetAt = ({ clientX, clientY }: StagePointer): Target | null => {
    const data = stage.pick(clientX, clientY)?.userData;
    return data ? { sign: data.sign, card: data.card, button: data.button } : null;
  };

  const tap = (target: Target | null) =>
    match(target ?? {})
      .with({ button: "uji" }, () => void test())
      .with({ button: "mustahil" }, () => refuse())
      .when(({ sign }) => typeof sign === "string", ({ sign }) => pickSign(sign ?? ""))
      .when(({ card }) => typeof card === "string", ({ card }) => pickCard(card ?? ""))
      .otherwise(() => undefined);

  const onPointer = (pointer: StagePointer) => {
    if (state.isDone) return;
    const target = targetAt(pointer);
    match(pointer.kind)
      .with("move", () => {
        if (sameTarget(target, state.hover) || (!target && !state.hover)) return;
        state.hover = target;
        onHover();
      })
      .with("down", () => tap(target))
      .with("up", () => undefined)
      .exhaustive();
  };

  const onKey = (key: string) => {
    if (state.isDone) return false;
    const spec = flow.info().spec;
    return match(key)
      .when((pressedKey) => /^[1-9]$/.test(pressedKey) && Number(pressedKey) <= spec.signs.length, (pressedKey) => handled(() => pickSign(spec.signs[Number(pressedKey) - 1]))())
      .when((pressedKey) => CARD_KEYS.indexOf(pressedKey) >= 0 && CARD_KEYS.indexOf(pressedKey) < spec.spellings.length, (pressedKey) => handled(() => pickCard(spec.spellings[CARD_KEYS.indexOf(pressedKey)]))())
      .with(" ", "Enter", handled(() => void test()))
      .with("Backspace", handled(() => refuse()))
      .with("Escape", handled(() => deselect()))
      .otherwise(() => false);
  };

  return { onPointer, onKey };
}
