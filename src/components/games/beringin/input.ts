import { match } from "ts-pattern";
import type { IsometricStage, StagePointer } from "../engine";
import type { Flow } from "./flow";
import { sameTarget, type SessionState, type Target } from "./state";
import { constant } from "lodash-es";

/** Maps pointer and keyboard input to the phase in play, with hover rings and hover notes. */
export function createInput(stage: IsometricStage, state: SessionState, flow: Flow) {
  const { phase, ringFor, toast } = flow;
  const targetAt = ({ clientX, clientY }: StagePointer): Target | null => {
    const userData = stage.pick(clientX, clientY)?.userData;
    return userData
      ? {
          knot: userData.knot,
          seed: userData.seed,
          ghost: userData.ghost,
          twig: userData.twig,
          soil: userData.soil,
          button: userData.button,
          kid: userData.kid,
          reveal: userData.reveal,
        }
      : null;
  };

  const hoverAt = (target: Target | null) => {
    if (sameTarget(target, state.hover) || (!target && !state.hover)) return;
    state.hover = target;
    phase()?.synchronize();
    ringFor(target);
    const note = target && !state.isBusy && !state.isDone ? phase()?.note(target) : null;
    if (note) toast(note, "info");
  };

  const onPointer = (pointer: StagePointer) => {
    if (state.isDone) return;
    const target = targetAt(pointer);
    const whenMove = () => hoverAt(target);
    const whenDown = () => phase()?.tap(target);
    match(pointer.kind).with("move", whenMove).with("down", whenDown).with("up", constant(undefined)).exhaustive();
  };

  const onKey = (key: string) => (state.isDone ? false : (phase()?.key(key) ?? false));

  return { onPointer, onKey };
}
