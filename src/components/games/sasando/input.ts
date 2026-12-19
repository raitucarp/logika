import * as THREE from "three";
import { match } from "ts-pattern";
import type { IsoStage, StagePointer } from "../engine";
import type { Bisect } from "./bisect";
import type { Choosing } from "./choose";
import type { Flow } from "./flow";
import { sameTarget, type SessionState, type Target } from "./state";
import type { Tuning } from "./tuning";

/** Is the object and every ancestor visible? (The picker only checks the hit mesh itself.) */
const shownChain = (node: THREE.Object3D | null): boolean => !node || (node.visible && shownChain(node.parent));

/** Runs a key action and reports the key as handled (so the page does not scroll). */
const handled = (action: () => unknown) => {
  action();
  return true;
};

export interface InputDeps {
  readonly stage: IsoStage;
  readonly state: SessionState;
  readonly flow: Flow;
  readonly tuning: Tuning;
  readonly choosing: Choosing;
  readonly bisect: Bisect;
  readonly plaqueIds: () => string[];
  readonly press: (id: string) => void;
}

/**
 * Maps pointer and keyboard input to the actions. A click on a string puts
 * the gate after that turn (settle steps) or shows its pitches on the note
 * board; a click on a plaque presses it. Keys: 1–9 press the plaques in
 * order; in the digit steps 0–9 strike a digit; Space turns the peg; the
 * arrows move the gate; Enter listens, locks, pairs or lets the pegs meet.
 */
export function createInput(deps: InputDeps) {
  const { stage, state, flow, tuning, choosing, bisect, plaqueIds } = deps;

  const targetAt = ({ clientX, clientY }: StagePointer): Target | null => {
    const hit = stage.pick(clientX, clientY);
    if (!hit || !shownChain(hit)) return null;
    const { userData } = hit;
    if (typeof userData.plaque === "string") return { plaque: userData.plaque };
    return typeof userData.turn === "number" ? { turn: userData.turn } : null;
  };

  const plaque = (id: string) => {
    deps.press(id);
    match(flow.step())
      .with({ kind: "settle" }, () => match(id).with("turn", tuning.turn).with("listen", tuning.listen).with("never", tuning.never).otherwise(() => undefined))
      .with({ kind: "digits" }, () => (id === "lock" ? tuning.lock() : tuning.strike(Number(id.slice(1)))))
      .with({ kind: "bisect" }, () => (id === "meet" ? bisect.meet() : bisect.test(id === "down" ? "down" : "up")))
      .otherwise(() => choosing.press(id));
  };

  const tapString = (turn: number) => {
    if (flow.step().kind === "settle") return tuning.gate(turn);
    state.hover = { turn };
    flow.sync();
  };

  const tap = (target: Target | null) => {
    if (!target) return;
    if (target.plaque) return plaque(target.plaque);
    if (target.turn !== undefined) tapString(target.turn);
  };

  const onPointer = (pointer: StagePointer) => {
    if (state.isDone) return;
    const target = targetAt(pointer);
    match(pointer.kind)
      .with("move", () => {
        if (sameTarget(target, state.hover) || (!target && !state.hover)) return;
        state.hover = target;
        flow.sync();
      })
      .with("down", () => tap(target))
      .with("up", () => undefined)
      .exhaustive();
  };

  /** Enter: the step's committing plaque. */
  const commit = () =>
    match(flow.step().kind)
      .with("settle", "mix", () => plaque("listen"))
      .with("digits", () => plaque("lock"))
      .with("pair", () => plaque("join"))
      .with("bisect", () => plaque("meet"))
      .otherwise(() => undefined);

  const onKey = (key: string) => {
    if (state.isDone) return false;
    const kind = flow.step().kind;
    return match(key)
      .when((pressedKey) => kind === "digits" && /^[0-9]$/.test(pressedKey), (pressedKey) => handled(() => plaque(`d${pressedKey}`)))
      .when((pressedKey) => /^[1-9]$/.test(pressedKey) && Number(pressedKey) <= plaqueIds().length, (pressedKey) => handled(() => plaque(plaqueIds()[Number(pressedKey) - 1])))
      .with(" ", () => handled(() => (kind === "settle" ? plaque("turn") : undefined)))
      .with("ArrowLeft", () => handled(() => tuning.moveGate(-1)))
      .with("ArrowRight", () => handled(() => tuning.moveGate(1)))
      .with("Enter", () => handled(commit))
      .with("Escape", () => handled(() => {
        Object.assign(state, { left: null, right: null, picks: [], cand: null });
        flow.sync();
      }))
      .otherwise(() => false);
  };

  return { onPointer, onKey };
}
