import { match } from "ts-pattern";
import type { IsoStage, StagePointer } from "../engine";
import type { Actions } from "./actions";
import type { Flow } from "./flow";
import { sameTarget, type SessionState, type Target } from "./state";

/** Runs a key action and reports the key as handled (so the page does not scroll). */
const handled = (fn: () => unknown) => () => {
  fn();
  return true;
};

const MAT_KEYS = "asdfghjkl";

/**
 * Maps pointer and keyboard input to the actions. Keys: 1–9 pick the dancer
 * at that place in the saf, a s d f g h j k l the mat at that place in the
 * row, Space or Enter claps (Tepuk), Backspace refuses (Tolak), Escape puts
 * a picked-up dancer down.
 */
export function createInput(stage: IsoStage, state: SessionState, flow: Flow, actions: Actions, onHover: () => void) {
  const targetAt = (p: StagePointer): Target | null => {
    const data = stage.pick(p.clientX, p.clientY)?.userData;
    return data ? { dancer: data.dancer, mat: data.mat, button: data.button } : null;
  };

  const tap = (t: Target | null) =>
    match(t ?? {})
      .with({ button: "tepuk" }, () => flow.clap(false))
      .with({ button: "tolak" }, () => flow.refuse())
      .when((x) => typeof x.dancer === "string", (x) => actions.pickDancer(x.dancer ?? ""))
      .when((x) => typeof x.mat === "string", (x) => actions.pickMat(x.mat ?? ""))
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
      .when((k) => /^[1-9]$/.test(k) && Number(k) <= r.dancers.length, (k) => handled(() => actions.pickDancer(r.dancers[Number(k) - 1]))())
      .when((k) => MAT_KEYS.indexOf(k) >= 0 && MAT_KEYS.indexOf(k) < r.mats.length, (k) => handled(() => actions.pickMat(r.mats[MAT_KEYS.indexOf(k)]))())
      .with(" ", "Enter", handled(() => flow.clap(false)))
      .with("Backspace", handled(() => flow.refuse()))
      .with("Escape", handled(() => actions.deselect()))
      .otherwise(() => false);
  };

  return { onPointer, onKey };
}
