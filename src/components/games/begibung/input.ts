import { P, match } from "ts-pattern";
import type { IsometricStage, StagePointer } from "../engine";
import type { Aturan } from "./aturan";
import type { Count } from "./count";
import type { Decide } from "./decide";
import type { Linking } from "./linking";
import type { ButtonId } from "./panel-plan";
import type { KeyId } from "./panel-plan-rows";
import type { SessionState, Target } from "./state";
import { constant } from "lodash-es";
import type { GuardedAction } from "../engine/types";

type LinkButtonId = "chain" | "flip" | "uneven";

interface WhenWithButtonInput {
  button: ButtonId;
}

interface WhenWithKeyInput {
  key: KeyId;
}

/** Runs a key action and reports the key as handled (so the page does not scroll). */
const handled = (action: GuardedAction) => () => {
  action();
  return true;
};

const sameTarget = (target: Target | null, otherTarget: Target | null) =>
  !!target &&
  !!otherTarget &&
  target.button === otherTarget.button &&
  target.key === otherTarget.key &&
  target.card === otherTarget.card &&
  target.item?.row === otherTarget.item?.row &&
  target.item?.id === otherTarget.item?.id;

interface Actions {
  readonly linking: Linking;
  readonly decide: Decide;
  readonly aturan: Aturan;
  readonly count: Count;
  readonly endless: () => boolean;
}

const isDigitKey = (pressedKey: string) => /^[0-9]$/.test(pressedKey);

/**
 * Maps pointer and keyboard input to the actions. Keys on endless steps:
 * the digits and "-" type a position, Backspace deletes, Enter answers a
 * check (or checks the upper row while choosing). Escape clears a selection.
 */
export function createInput(stage: IsometricStage, state: SessionState, actions: Actions, onHover: VoidFunction) {
  const { count, endless, aturan, decide, linking } = actions;
  const targetAt = ({ clientX, clientY }: StagePointer): Target | null => {
    const hit = stage.pick(clientX, clientY);
    if (!hit || !hit.visible || !hit.userData.pick) return null;
    const { userData } = hit;
    return { item: userData.item, button: userData.button, key: userData.key, card: userData.card };
  };

  const pressButton = (id: ButtonId) => {
    const whenCount = () => void count.press();
    const whenServe = () => (endless() ? aturan.serve() : decide.press("serve"));
    const whenUnevenOrFlipOrChain = (buttonId: LinkButtonId) => decide.press(buttonId);
    return match(id)
      .with("count", whenCount)
      .with("serve", whenServe)
      .with("uneven", "flip", "chain", whenUnevenOrFlipOrChain)
      .exhaustive();
  };

  const tap = (target: Target | null) => {
    const whenWithButton = ({ button }: WhenWithButtonInput) => pressButton(button);
    const whenWithKey = ({ key }: WhenWithKeyInput) => aturan.pressKey(key);
    const isNumber = ({ card }: Target) => typeof card === "number";
    const whenNumber = ({ card }: Target) => aturan.clickCard(card ?? 0);
    const hasItem = ({ item }: Target) => !!item;
    const whenHasItem = (otherTarget: Target) => {
      const { item } = otherTarget;
      if (item) return endless() ? aturan.clickItem(item.row, item.id) : linking.clickItem(item);
    };
    const otherwiseDeselect = () => {
      state.selected = null;
      onHover();
    };
    return match(target ?? {})
      .with({ button: P.string }, whenWithButton)
      .with({ key: P.string }, whenWithKey)
      .when(isNumber, whenNumber)
      .when(hasItem, whenHasItem)
      .otherwise(otherwiseDeselect);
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
    if (state.isDone || !endless()) {
      const tapNothing = () => tap(null);
      return key === "Escape" ? handled(tapNothing)() : false;
    }
    const whenDigitKey = (pressedKey: string) => {
      const pressDigitKey = () => aturan.pressKey(pressedKey as KeyId);
      return handled(pressDigitKey)();
    };
    const pressMinusKey = () => aturan.pressKey("minus");
    const pressBackKey = () => aturan.pressKey("back");
    const pressAnswerKey = () => aturan.pressKey("a");
    return match(key)
      .when(isDigitKey, whenDigitKey)
      .with("-", "−", handled(pressMinusKey))
      .with("Backspace", handled(pressBackKey))
      .with("Enter", handled(pressAnswerKey))
      .otherwise(constant(false));
  };

  return { onPointer, onKey };
}
