import { match } from "ts-pattern";
import type { IsometricStage, StagePointer } from "../engine";
import type { Actions } from "./actions";
import type { Flow } from "./flow";
import { sameTarget, type SessionState, type Target } from "./state";
import { constant } from "lodash-es";
import type { GuardedAction } from "../engine/types";

/** Runs a key action and reports the key as handled (so the page does not scroll). */
const handled = (action: GuardedAction) => () => {
  action();
  return true;
};

const MATERIAL_KEYS = "asdfghjkl";

/**
 * Maps pointer and keyboard input to the actions. Keys: 1–9 pick the dancer
 * at that place in the saf, a s d f g h j k l the mat at that place in the
 * row, Space or Enter claps (Tepuk), Backspace refuses (Tolak), Escape puts
 * a picked-up dancer down.
 */
export function createInput(
  stage: IsometricStage,
  state: SessionState,
  flow: Flow,
  actions: Actions,
  onHover: VoidFunction
) {
  const { pickDancer, pickMaterial, deselect } = actions;
  const { clap, refuse } = flow;
  const targetAt = ({ clientX, clientY }: StagePointer): Target | null => {
    const data = stage.pick(clientX, clientY)?.userData;
    return data ? { dancer: data.dancer, rug: data.rug, button: data.button } : null;
  };

  const tap = (target: Target | null) => {
    const whenTepuk = () => clap(false);
    const whenTolak = () => refuse();
    const isDancerTap = ({ dancer }: Target) => typeof dancer === "string";
    const whenDancerTapped = ({ dancer }: Target) => pickDancer(dancer ?? "");
    const isRugTap = ({ rug }: Target) => typeof rug === "string";
    const whenRugTapped = ({ rug }: Target) => pickMaterial(rug ?? "");
    return match(target ?? {})
      .with({ button: "tepuk" }, whenTepuk)
      .with({ button: "tolak" }, whenTolak)
      .when(isDancerTap, whenDancerTapped)
      .when(isRugTap, whenRugTapped)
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
    const isDancerKey = (pressedKey: string) =>
      /^[1-9]$/.test(pressedKey) && Number(pressedKey) <= specification.dancers.length;
    const whenDancerKey = (pressedKey: string) => {
      const pickNumberedDancer = () => pickDancer(specification.dancers[Number(pressedKey) - 1]);
      return handled(pickNumberedDancer)();
    };
    const isRugKey = (pressedKey: string) =>
      MATERIAL_KEYS.indexOf(pressedKey) >= 0 && MATERIAL_KEYS.indexOf(pressedKey) < specification.rugs.length;
    const whenRugKey = (pressedKey: string) => {
      const pickLetteredRug = () => pickMaterial(specification.rugs[MATERIAL_KEYS.indexOf(pressedKey)]);
      return handled(pickLetteredRug)();
    };
    const clapTepuk = () => clap(false);
    const refuseCall = () => refuse();
    const releaseDancer = () => deselect();
    return match(key)
      .when(isDancerKey, whenDancerKey)
      .when(isRugKey, whenRugKey)
      .with(" ", "Enter", handled(clapTepuk))
      .with("Backspace", handled(refuseCall))
      .with("Escape", handled(releaseDancer))
      .otherwise(constant(false));
  };

  return { onPointer, onKey };
}
