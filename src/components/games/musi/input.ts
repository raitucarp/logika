import * as THREE from "three";
import { match } from "ts-pattern";
import type { IsometricStage, StagePointer } from "../engine";
import type { Actions } from "./actions";
import type { Flow } from "./flow";
import type { SessionState } from "./state";
import type { BankId } from "./types";
import { constant } from "lodash-es";
import type { GuardedAction } from "../engine/types";

/** Is the object and every ancestor visible? (The picker only checks the hit mesh itself.) */
const shownChain = (node: THREE.Object3D | null): boolean => !node || (node.visible && shownChain(node.parent));

/** Runs a key action and reports the key as handled (so the page does not scroll). */
const handled = (action: GuardedAction) => () => {
  action();
  return true;
};

export interface InputDependencies {
  readonly stage: IsometricStage;
  readonly state: SessionState;
  readonly flow: Flow;
  readonly actions: Actions;
  readonly plaqueIds: () => string[];
  readonly press: (id: string) => void;
  readonly onHover: () => void;
}

/**
 * Maps pointer and keyboard input to the actions. A click on a plaque pulls
 * that lever (or uses that tool, or gives that answer); a click on a raft
 * explains its record. The digits 1–9 press the plaques in order.
 */
export function createInput(dependencies: InputDependencies) {
  const { stage, state, flow, actions, onHover, plaqueIds } = dependencies;

  const targetAt = ({ clientX, clientY }: StagePointer): string | null => {
    const hit = stage.pick(clientX, clientY);
    if (!hit || !shownChain(hit)) return null;
    const { userData } = hit;
    const isPlaqueTarget = () => typeof userData.plaque === "string";
    const isRaftTarget = () => typeof userData.raft === "string";
    return match(userData)
      .when(isPlaqueTarget, constant(userData.plaque))
      .when(isRaftTarget, constant(`raft:${userData.raft}`))
      .otherwise(constant(null));
  };

  const plaque = (id: string) => {
    if (!flow.idle()) return;
    dependencies.press(id);
    const [kind, argument] = id.split(":");
    const whenLeverPlaque = () => actions.lever(Number(argument));
    const whenTranslatePlaque = () => actions.booth();
    const whenForget = () => actions.glasses();
    const whenClaim = () => actions.claim();
    const whenAsk = () => actions.answer(Number(argument));
    const whenRepeat = () => actions.repeat();
    match(kind)
      .with("move", whenLeverPlaque)
      .with("tr", whenTranslatePlaque)
      .with("forget", whenForget)
      .with("claim", whenClaim)
      .with("ask", whenAsk)
      .with("repeat", whenRepeat)
      .otherwise(constant(undefined));
  };

  const tap = (text: string | null) => {
    if (!text) return;
    if (text.startsWith("raft:")) return flow.idle() ? actions.raftInformation(text.slice(5) as BankId) : undefined;
    plaque(text);
  };

  const onPointer = (pointer: StagePointer) => {
    if (state.isDone) return;
    const target = targetAt(pointer);
    const whenPointerMoves = () => {
      if (target === state.hover) return;
      state.hover = target;
      onHover();
    };
    const whenDown = () => tap(target);
    match(pointer.kind)
      .with("move", whenPointerMoves)
      .with("down", whenDown)
      .with("up", constant(undefined))
      .exhaustive();
  };

  const onKey = (key: string) => {
    if (state.isDone) return false;
    const ids = plaqueIds();
    const isPlaqueKey = (pressedKey: string) => /^[1-9]$/.test(pressedKey) && Number(pressedKey) <= ids.length;
    const whenPlaqueKey = (pressedKey: string) => {
      const pressKeyedPlaque = () => plaque(ids[Number(pressedKey) - 1]);
      return handled(pressKeyedPlaque)();
    };
    return match(key).when(isPlaqueKey, whenPlaqueKey).otherwise(constant(false));
  };

  return { onPointer, onKey };
}
