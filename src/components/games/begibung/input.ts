import { match } from "ts-pattern";
import type { IsoStage, StagePointer } from "../engine";
import type { Aturan } from "./aturan";
import type { Count } from "./count";
import type { Decide } from "./decide";
import type { Linking } from "./linking";
import type { ButtonId, KeyId } from "./panel-plan";
import type { SessionState, Target } from "./state";

/** Runs a key action and reports the key as handled (so the page does not scroll). */
const handled = (fn: () => unknown) => () => {
  fn();
  return true;
};

const sameTarget = (a: Target | null, b: Target | null) =>
  !!a && !!b && a.button === b.button && a.key === b.key && a.card === b.card && a.item?.row === b.item?.row && a.item?.id === b.item?.id;

interface Actions {
  linking: Linking;
  decide: Decide;
  aturan: Aturan;
  count: Count;
  endless: () => boolean;
}

/**
 * Maps pointer and keyboard input to the actions. Keys on endless steps:
 * the digits and "-" type a position, Backspace deletes, Enter answers a
 * check (or checks the upper row while choosing). Escape clears a selection.
 */
export function createInput(stage: IsoStage, state: SessionState, a: Actions, onHover: () => void) {
  const targetAt = (p: StagePointer): Target | null => {
    const hit = stage.pick(p.clientX, p.clientY);
    if (!hit || !hit.visible || !hit.userData.pick) return null;
    const d = hit.userData;
    return { item: d.item, button: d.button, key: d.key, card: d.card };
  };

  const pressButton = (id: ButtonId) =>
    match(id)
      .with("count", () => void a.count.press())
      .with("serve", () => (a.endless() ? a.aturan.serve() : a.decide.press("serve")))
      .with("uneven", "flip", "chain", (b) => a.decide.press(b))
      .exhaustive();

  const tap = (t: Target | null) =>
    match(t ?? {})
      .when((x) => !!x.button, (x) => pressButton(x.button as ButtonId))
      .when((x) => !!x.key, (x) => a.aturan.pressKey(x.key as KeyId))
      .when((x) => typeof x.card === "number", (x) => a.aturan.clickCard(x.card ?? 0))
      .when((x) => !!x.item, (x) => {
        const it = x.item;
        if (it) return a.endless() ? a.aturan.clickItem(it.row, it.id) : a.linking.clickItem(it);
      })
      .otherwise(() => {
        state.selected = null;
        onHover();
      });

  const onPointer = (p: StagePointer) => {
    if (state.done) return;
    const t = targetAt(p);
    match(p.kind)
      .with("move", () => {
        if (sameTarget(t, state.hover) || (!t && !state.hover)) return;
        state.hover = t;
        onHover();
      })
      .with("down", () => tap(t))
      .with("up", () => undefined)
      .exhaustive();
  };

  const onKey = (key: string) => {
    if (state.done || !a.endless()) return key === "Escape" ? handled(() => tap(null))() : false;
    return match(key)
      .when((k) => /^[0-9]$/.test(k), (k) => handled(() => a.aturan.pressKey(k as KeyId))())
      .with("-", "−", handled(() => a.aturan.pressKey("minus")))
      .with("Backspace", handled(() => a.aturan.pressKey("back")))
      .with("Enter", handled(() => a.aturan.pressKey("a")))
      .otherwise(() => false);
  };

  return { onPointer, onKey };
}
