import { P, match } from "ts-pattern";
import type { IsoStage, StagePointer } from "../engine";
import type { Aturan } from "./aturan";
import type { Count } from "./count";
import type { Decide } from "./decide";
import type { Linking } from "./linking";
import type { ButtonId, KeyId } from "./panel-plan";
import type { SessionState, Target } from "./state";

/** Runs a key action and reports the key as handled (so the page does not scroll). */
const handled = (action: () => unknown) => () => {
  action();
  return true;
};

const sameTarget = (target: Target | null, otherTarget: Target | null) =>
  !!target && !!otherTarget && target.button === otherTarget.button && target.key === otherTarget.key && target.card === otherTarget.card && target.item?.row === otherTarget.item?.row && target.item?.id === otherTarget.item?.id;

interface Actions {
  readonly linking: Linking;
  readonly decide: Decide;
  readonly aturan: Aturan;
  readonly count: Count;
  readonly endless: () => boolean;
}

/**
 * Maps pointer and keyboard input to the actions. Keys on endless steps:
 * the digits and "-" type a position, Backspace deletes, Enter answers a
 * check (or checks the upper row while choosing). Escape clears a selection.
 */
export function createInput(stage: IsoStage, state: SessionState, actions: Actions, onHover: () => void) {
  const { count, endless, aturan, decide, linking } = actions;
  const targetAt = ({ clientX, clientY }: StagePointer): Target | null => {
    const hit = stage.pick(clientX, clientY);
    if (!hit || !hit.visible || !hit.userData.pick) return null;
    const { userData } = hit;
    return { item: userData.item, button: userData.button, key: userData.key, card: userData.card };
  };

  const pressButton = (id: ButtonId) =>
    match(id)
      .with("count", () => void count.press())
      .with("serve", () => (endless() ? aturan.serve() : decide.press("serve")))
      .with("uneven", "flip", "chain", (b) => decide.press(b))
      .exhaustive();

  const tap = (target: Target | null) =>
    match(target ?? {})
      .with({ button: P.string }, ({ button }) => pressButton(button))
      .with({ key: P.string }, ({ key }) => aturan.pressKey(key))
      .when(({ card }) => typeof card === "number", ({ card }) => aturan.clickCard(card ?? 0))
      .when(({ item }) => !!item, (otherTarget) => {
        const { item } = otherTarget;
        if (item) return endless() ? aturan.clickItem(item.row, item.id) : linking.clickItem(item);
      })
      .otherwise(() => {
        state.selected = null;
        onHover();
      });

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
    if (state.isDone || !endless()) return key === "Escape" ? handled(() => tap(null))() : false;
    return match(key)
      .when((pressedKey) => /^[0-9]$/.test(pressedKey), (pressedKey) => handled(() => aturan.pressKey(pressedKey as KeyId))())
      .with("-", "−", handled(() => aturan.pressKey("minus")))
      .with("Backspace", handled(() => aturan.pressKey("back")))
      .with("Enter", handled(() => aturan.pressKey("a")))
      .otherwise(() => false);
  };

  return { onPointer, onKey };
}
