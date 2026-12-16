import * as THREE from "three";
import { match } from "ts-pattern";
import type { IsoStage, StagePointer } from "../engine";
import type { Bisect } from "./bisect";
import type { Choosing } from "./choose";
import type { Flow } from "./flow";
import { sameTarget, type SessionState, type Target } from "./state";
import type { Tuning } from "./tuning";

/** Is the object and every ancestor visible? (The picker only checks the hit mesh itself.) */
const shownChain = (o: THREE.Object3D | null): boolean => !o || (o.visible && shownChain(o.parent));

/** Runs a key action and reports the key as handled (so the page does not scroll). */
const handled = (fn: () => unknown) => {
  fn();
  return true;
};

export interface InputDeps {
  stage: IsoStage;
  state: SessionState;
  flow: Flow;
  tuning: Tuning;
  choosing: Choosing;
  bisect: Bisect;
  plaqueIds: () => string[];
  press: (id: string) => void;
}

/**
 * Maps pointer and keyboard input to the actions. A click on a string puts
 * the gate after that turn (settle steps) or shows its pitches on the note
 * board; a click on a plaque presses it. Keys: 1–9 press the plaques in
 * order; in the digit steps 0–9 strike a digit; Space turns the peg; the
 * arrows move the gate; Enter listens, locks, pairs or lets the pegs meet.
 */
export function createInput(d: InputDeps) {
  const { stage, state, flow, tuning, choosing, bisect } = d;

  const targetAt = (p: StagePointer): Target | null => {
    const hit = stage.pick(p.clientX, p.clientY);
    if (!hit || !shownChain(hit)) return null;
    const u = hit.userData;
    if (typeof u.plaque === "string") return { plaque: u.plaque };
    return typeof u.turn === "number" ? { turn: u.turn } : null;
  };

  const plaque = (id: string) => {
    d.press(id);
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

  const tap = (t: Target | null) => {
    if (!t) return;
    if (t.plaque) return plaque(t.plaque);
    if (t.turn !== undefined) tapString(t.turn);
  };

  const onPointer = (p: StagePointer) => {
    if (state.done) return;
    const t = targetAt(p);
    match(p.kind)
      .with("move", () => {
        if (sameTarget(t, state.hover) || (!t && !state.hover)) return;
        state.hover = t;
        flow.sync();
      })
      .with("down", () => tap(t))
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
    if (state.done) return false;
    const kind = flow.step().kind;
    return match(key)
      .when((k) => kind === "digits" && /^[0-9]$/.test(k), (k) => handled(() => plaque(`d${k}`)))
      .when((k) => /^[1-9]$/.test(k) && Number(k) <= d.plaqueIds().length, (k) => handled(() => plaque(d.plaqueIds()[Number(k) - 1])))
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
