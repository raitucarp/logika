import { match } from "ts-pattern";
import type { IsoStage, StagePointer } from "../engine";
import type { Actions } from "./actions";
import type { Flow } from "./flow";
import { sameTarget, type SessionState, type Target } from "./state";
import type { Verdict } from "./verdict";

/** Runs a key action and reports the key as handled (so the page does not scroll). */
const handled = (fn: () => unknown) => () => {
  fn();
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
  const targetAt = (p: StagePointer): Target | null => {
    const data = stage.pick(p.clientX, p.clientY)?.userData;
    return data ? { sign: data.sign, card: data.card, button: data.button } : null;
  };

  const tap = (t: Target | null) =>
    match(t ?? {})
      .with({ button: "uji" }, () => void verdict.test())
      .with({ button: "mustahil" }, () => verdict.refuse())
      .when((x) => typeof x.sign === "string", (x) => actions.pickSign(x.sign ?? ""))
      .when((x) => typeof x.card === "string", (x) => actions.pickCard(x.card ?? ""))
      .otherwise(() => undefined);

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
    if (state.done) return false;
    const r = flow.info().spec;
    return match(key)
      .when((k) => /^[1-9]$/.test(k) && Number(k) <= r.signs.length, (k) => handled(() => actions.pickSign(r.signs[Number(k) - 1]))())
      .when((k) => CARD_KEYS.indexOf(k) >= 0 && CARD_KEYS.indexOf(k) < r.spellings.length, (k) => handled(() => actions.pickCard(r.spellings[CARD_KEYS.indexOf(k)]))())
      .with(" ", "Enter", handled(() => void verdict.test()))
      .with("Backspace", handled(() => verdict.refuse()))
      .with("Escape", handled(() => actions.deselect()))
      .otherwise(() => false);
  };

  return { onPointer, onKey };
}
