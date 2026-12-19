import { match } from "ts-pattern";
import type { IsoStage, StagePointer } from "../engine";
import type { Actions } from "./actions";
import type { Flow } from "./flow";
import { sameTarget, type SessionState, type Target } from "./state";

/** Runs a key action and reports the key as handled (so the page does not scroll). */
const handled = (action: () => unknown) => () => {
  action();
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
  const { pickDancer, pickMat, deselect } = actions;
  const { clap, refuse } = flow;
  const targetAt = ({ clientX, clientY }: StagePointer): Target | null => {
    const data = stage.pick(clientX, clientY)?.userData;
    return data ? { dancer: data.dancer, mat: data.mat, button: data.button } : null;
  };

  const tap = (target: Target | null) =>
    match(target ?? {})
      .with({ button: "tepuk" }, () => clap(false))
      .with({ button: "tolak" }, () => refuse())
      .when(({ dancer }) => typeof dancer === "string", ({ dancer }) => pickDancer(dancer ?? ""))
      .when(({ mat }) => typeof mat === "string", ({ mat }) => pickMat(mat ?? ""))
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
      .when((pressedKey) => /^[1-9]$/.test(pressedKey) && Number(pressedKey) <= spec.dancers.length, (pressedKey) => handled(() => pickDancer(spec.dancers[Number(pressedKey) - 1]))())
      .when((pressedKey) => MAT_KEYS.indexOf(pressedKey) >= 0 && MAT_KEYS.indexOf(pressedKey) < spec.mats.length, (pressedKey) => handled(() => pickMat(spec.mats[MAT_KEYS.indexOf(pressedKey)]))())
      .with(" ", "Enter", handled(() => clap(false)))
      .with("Backspace", handled(() => refuse()))
      .with("Escape", handled(() => deselect()))
      .otherwise(() => false);
  };

  return { onPointer, onKey };
}
