import * as THREE from "three";
import { match } from "ts-pattern";
import type { IsoStage, StagePointer } from "../engine";
import type { Actions } from "./actions";
import type { Flow } from "./flow";
import type { SessionState } from "./state";
import type { BankId } from "./types";

/** Is the object and every ancestor visible? (The picker only checks the hit mesh itself.) */
const shownChain = (node: THREE.Object3D | null): boolean => !node || (node.visible && shownChain(node.parent));

/** Runs a key action and reports the key as handled (so the page does not scroll). */
const handled = (action: () => unknown) => () => {
  action();
  return true;
};

export interface InputDeps {
  readonly stage: IsoStage;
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
export function createInput(deps: InputDeps) {
  const { stage, state, flow, actions, onHover, plaqueIds } = deps;

  const targetAt = ({ clientX, clientY }: StagePointer): string | null => {
    const hit = stage.pick(clientX, clientY);
    if (!hit || !shownChain(hit)) return null;
    const { userData } = hit;
    return match(userData)
      .when(() => typeof userData.plaque === "string", () => userData.plaque)
      .when(() => typeof userData.raft === "string", () => `raft:${userData.raft}`)
      .otherwise(() => null);
  };

  const plaque = (id: string) => {
    if (!flow.idle()) return;
    deps.press(id);
    const [kind, arg] = id.split(":");
    match(kind)
      .with("move", () => actions.lever(Number(arg)))
      .with("tr", () => actions.booth())
      .with("forget", () => actions.glasses())
      .with("claim", () => actions.claim())
      .with("ask", () => actions.answer(Number(arg)))
      .with("repeat", () => actions.repeat())
      .otherwise(() => undefined);
  };

  const tap = (text: string | null) => {
    if (!text) return;
    if (text.startsWith("raft:")) return flow.idle() ? actions.raftInfo(text.slice(5) as BankId) : undefined;
    plaque(text);
  };

  const onPointer = (pointer: StagePointer) => {
    if (state.isDone) return;
    const target = targetAt(pointer);
    match(pointer.kind)
      .with("move", () => {
        if (target === state.hover) return;
        state.hover = target;
        onHover();
      })
      .with("down", () => tap(target))
      .with("up", () => undefined)
      .exhaustive();
  };

  const onKey = (key: string) => {
    if (state.isDone) return false;
    const ids = plaqueIds();
    return match(key)
      .when((pressedKey) => /^[1-9]$/.test(pressedKey) && Number(pressedKey) <= ids.length, (pressedKey) => handled(() => plaque(ids[Number(pressedKey) - 1]))())
      .otherwise(() => false);
  };

  return { onPointer, onKey };
}
